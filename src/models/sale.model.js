import { pool } from '../config/database.js';
import { httpError } from '../utils.js';

export const SaleModel = {
  async create({ userId, sellerId = null, paymentMethod, channel = 'online', items }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const normalized = [];
      let total = 0;

      const groupedItems = new Map();
      const quantitiesByProduct = new Map();
      for (const item of items) {
        const productId = Number(item.productId);
        const quantity = Number(item.quantity);
        if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1) {
          throw httpError(400, 'Los productos y cantidades de la venta no son válidos.');
        }
        const talla = item.talla ? String(item.talla).trim().toUpperCase() : null;
        const key = `${productId}:${talla || ''}`;
        const previous = groupedItems.get(key);
        if (previous) previous.quantity += quantity;
        else groupedItems.set(key, { productId, quantity, talla });
        quantitiesByProduct.set(productId, (quantitiesByProduct.get(productId) || 0) + quantity);
      }

      const productsById = new Map();
      for (const [productId, quantity] of quantitiesByProduct) {
        const [rows] = await connection.execute(
          'SELECT id_producto, nombre, precio, stock FROM productos WHERE id_producto = ? AND activo = 1 FOR UPDATE',
          [productId]
        );
        const product = rows[0];
        if (!product) throw httpError(404, `El producto ${productId} no existe.`);
        if (product.stock < quantity) throw httpError(409, `Stock insuficiente para ${product.nombre}. Disponible: ${product.stock}.`);
        productsById.set(productId, product);
      }

      for (const item of groupedItems.values()) {
        const product = productsById.get(item.productId);
        const subtotal = Number(product.precio) * item.quantity;
        total += subtotal;
        normalized.push({
          productId: item.productId, quantity: item.quantity, talla: item.talla,
          price: Number(product.precio), subtotal
        });
      }
      const [invoice] = await connection.execute(
        `INSERT INTO facturas_venta (id_usuario, id_vendedor, fecha, metodo_pago, total, canal, estado)
         VALUES (?, ?, NOW(), ?, ?, ?, 'Pagada')`,
        [userId, sellerId, paymentMethod, total, channel]
      );

      for (const item of normalized) {
        await connection.execute(
          `INSERT INTO detalle_venta (id_factura, id_producto, cantidad, talla, precio_unitario, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [invoice.insertId, item.productId, item.quantity, item.talla, item.price, item.subtotal]
        );
        await connection.execute(
          'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
          [item.quantity, item.productId]
        );
      }

      await connection.commit();
      return { id: invoice.insertId, total, metodoPago: paymentMethod, canal: channel, estado: 'Pagada', items: normalized };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async list() {
    const [rows] = await pool.execute(
      `SELECT f.id_factura AS id, f.fecha, f.total, f.metodo_pago AS metodoPago, f.canal, f.estado,
              u.nombre AS cliente, u.apellido AS apellidoCliente
       FROM facturas_venta f
       INNER JOIN usuarios u ON u.id_usuario = f.id_usuario
       ORDER BY f.id_factura DESC LIMIT 200`
    );
    return rows;
  }
};
