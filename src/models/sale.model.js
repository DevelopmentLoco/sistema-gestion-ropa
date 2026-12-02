import { pool } from '../config/database.js';
import { httpError, normalizeSaleItems } from '../utils.js';

export const SaleModel = {
  async create({ userId, sellerId = null, paymentMethod, channel = 'online', items }) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const normalizedInput = normalizeSaleItems(items);
      const groupedItems = normalizedInput.items;
      const quantitiesByProduct = normalizedInput.quantitiesByProduct;

      const productsById = new Map();

      for (const [productId, quantity] of quantitiesByProduct) {
        const [rows] = await connection.execute(
          `SELECT id_producto, nombre, precio, stock
           FROM productos
           WHERE id_producto = ? AND activo = 1
           FOR UPDATE`,
          [productId]
        );

        const product = rows[0];

        if (!product) {
          throw httpError(404, `El producto ${productId} no existe.`);
        }

        if (product.stock < quantity) {
          throw httpError(
            409,
            `Stock insuficiente para ${product.nombre}. Disponible: ${product.stock}.`
          );
        }

        productsById.set(productId, product);
      }

      const normalizedItems = [];
      let total = 0;

      for (const item of groupedItems) {
        const product = productsById.get(item.productId);
        const subtotal = Number(product.precio) * item.quantity;

        total += subtotal;
        normalizedItems.push({
          productId: item.productId,
          quantity: item.quantity,
          talla: item.talla,
          price: Number(product.precio),
          subtotal
        });
      }

      const [invoice] = await connection.execute(
        `INSERT INTO facturas_venta
          (id_usuario, id_vendedor, fecha, metodo_pago, total, canal, estado)
         VALUES (?, ?, NOW(), ?, ?, ?, 'Pagada')`,
        [userId, sellerId, paymentMethod, total, channel]
      );

      for (const item of normalizedItems) {
        await connection.execute(
          `INSERT INTO detalle_venta
            (id_factura, id_producto, cantidad, talla, precio_unitario, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            invoice.insertId,
            item.productId,
            item.quantity,
            item.talla,
            item.price,
            item.subtotal
          ]
        );

        await connection.execute(
          'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
          [item.quantity, item.productId]
        );
      }

      await connection.commit();

      return {
        id: invoice.insertId,
        total,
        metodoPago: paymentMethod,
        canal: channel,
        estado: 'Pagada',
        items: normalizedItems
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async list() {
    const [rows] = await pool.execute(
      `SELECT f.id_factura AS id, f.fecha, f.total,
              f.metodo_pago AS metodoPago, f.canal, f.estado,
              u.nombre AS cliente, u.apellido AS apellidoCliente,
              u.correo
       FROM facturas_venta f
       INNER JOIN usuarios u ON u.id_usuario = f.id_usuario
       ORDER BY f.id_factura DESC
       LIMIT 200`
    );

    return rows;
  },

  async listByUser(userId) {
    const [rows] = await pool.execute(
      `SELECT id_factura AS id, fecha, total,
              metodo_pago AS metodoPago, canal, estado
       FROM facturas_venta
       WHERE id_usuario = ?
       ORDER BY id_factura DESC`,
      [userId]
    );

    return rows;
  },

  async findById(id) {
    const [invoices] = await pool.execute(
      `SELECT f.id_factura AS id, f.id_usuario AS userId,
              f.fecha, f.total, f.metodo_pago AS metodoPago,
              f.canal, f.estado,
              u.nombre AS cliente, u.apellido AS apellidoCliente,
              u.correo
       FROM facturas_venta f
       INNER JOIN usuarios u ON u.id_usuario = f.id_usuario
       WHERE f.id_factura = ?`,
      [id]
    );

    if (!invoices.length) {
      return null;
    }

    const [items] = await pool.execute(
      `SELECT d.id_producto AS productId, p.nombre,
              d.cantidad AS quantity, d.talla,
              d.precio_unitario AS price, d.subtotal
       FROM detalle_venta d
       INNER JOIN productos p ON p.id_producto = d.id_producto
       WHERE d.id_factura = ?`,
      [id]
    );

    return { ...invoices[0], items };
  },

  async createReturnRequest(invoiceId, userId, reason) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [invoices] = await connection.execute(
        `SELECT id_factura, estado
         FROM facturas_venta
         WHERE id_factura = ? AND id_usuario = ?
         FOR UPDATE`,
        [invoiceId, userId]
      );

      if (!invoices.length) {
        throw httpError(404, 'No encontramos esa factura en tu cuenta.');
      }

      if (invoices[0].estado !== 'Pagada') {
        throw httpError(409, 'Solo puedes solicitar la devolución de una compra pagada.');
      }

      const [existing] = await connection.execute(
        'SELECT id_devolucion FROM solicitudes_devolucion WHERE id_factura = ?',
        [invoiceId]
      );

      if (existing.length) {
        throw httpError(409, 'Esta factura ya tiene una solicitud de devolución registrada.');
      }

      const [result] = await connection.execute(
        `INSERT INTO solicitudes_devolucion
          (id_factura, id_usuario, motivo, estado)
         VALUES (?, ?, ?, 'Pendiente')`,
        [invoiceId, userId, reason]
      );

      await connection.commit();

      return {
        id: result.insertId,
        facturaId: invoiceId,
        motivo: reason,
        estado: 'Pendiente'
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async listReturnRequests() {
    const [rows] = await pool.execute(
      `SELECT d.id_devolucion AS id, d.id_factura AS facturaId,
              d.motivo, d.estado, d.fecha_solicitud AS fecha,
              u.nombre, u.apellido, u.correo
       FROM solicitudes_devolucion d
       INNER JOIN usuarios u ON u.id_usuario = d.id_usuario
       ORDER BY d.fecha_solicitud DESC`
    );

    return rows;
  },

  async resolveReturnRequest(returnId, status, adminId) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [requests] = await connection.execute(
        `SELECT id_devolucion, id_factura, estado
         FROM solicitudes_devolucion
         WHERE id_devolucion = ?
         FOR UPDATE`,
        [returnId]
      );

      const request = requests[0];

      if (!request) {
        throw httpError(404, 'Solicitud de devolución no encontrada.');
      }

      if (request.estado !== 'Pendiente') {
        throw httpError(409, 'Esta solicitud ya fue gestionada.');
      }

      if (status === 'Aprobada') {
        const [items] = await connection.execute(
          `SELECT id_producto, cantidad
           FROM detalle_venta
           WHERE id_factura = ?`,
          [request.id_factura]
        );

        for (const item of items) {
          await connection.execute(
            'UPDATE productos SET stock = stock + ? WHERE id_producto = ?',
            [item.cantidad, item.id_producto]
          );

          await connection.execute(
            `INSERT INTO movimientos_inventario
              (id_producto, id_usuario, tipo, cantidad, observacion)
             VALUES (?, ?, 'DEVOLUCION', ?, ?)`,
            [
              item.id_producto,
              adminId,
              item.cantidad,
              `Devolución aprobada de factura #${request.id_factura}`
            ]
          );
        }

        await connection.execute(
          "UPDATE facturas_venta SET estado = 'Devuelta' WHERE id_factura = ?",
          [request.id_factura]
        );
      }

      await connection.execute(
        `UPDATE solicitudes_devolucion
         SET estado = ?, fecha_respuesta = CURRENT_TIMESTAMP
         WHERE id_devolucion = ?`,
        [status, returnId]
      );

      await connection.commit();

      return { id: returnId, facturaId: request.id_factura, estado: status };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async employeeSummary(employeeId) {
    const [[today]] = await pool.execute(
      `SELECT COUNT(*) AS ventasHoy,
              COALESCE(SUM(total), 0) AS totalHoy
       FROM facturas_venta
       WHERE id_vendedor = ?
         AND estado = 'Pagada'
         AND DATE(fecha) = CURRENT_DATE()`,
      [employeeId]
    );

    const [[month]] = await pool.execute(
      `SELECT COUNT(*) AS ventasMes,
              COALESCE(SUM(total), 0) AS totalMes
       FROM facturas_venta
       WHERE id_vendedor = ?
         AND estado = 'Pagada'
         AND YEAR(fecha) = YEAR(CURRENT_DATE())
         AND MONTH(fecha) = MONTH(CURRENT_DATE())`,
      [employeeId]
    );

    return { ...today, ...month };
  },

  async summary() {
    const [[sales]] = await pool.execute(
      `SELECT COUNT(*) AS totalVentas,
              COALESCE(SUM(total), 0) AS ingresos
       FROM facturas_venta
       WHERE estado = 'Pagada'`
    );

    const [[inventory]] = await pool.execute(
      `SELECT COUNT(*) AS referencias,
              COALESCE(SUM(stock), 0) AS unidades,
              SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) AS stockBajo
       FROM productos
       WHERE activo = 1`
    );

    const [[users]] = await pool.execute(
      "SELECT COUNT(*) AS clientes FROM usuarios WHERE rol = 'cliente' AND estado = 'Activo'"
    );

    return { ...sales, ...inventory, ...users };
  }
};
