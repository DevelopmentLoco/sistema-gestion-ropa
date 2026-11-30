import { pool } from '../config/database.js';
import { httpError } from '../utils.js';

const SELECT_PRODUCT = `
  SELECT
    p.id_producto AS id,
    p.nombre,
    p.categoria,
    p.talla,
    p.color,
    p.material,
    p.precio,
    p.precio_anterior AS antes,
    p.stock,
    p.imagen,
    p.activo,
    p.id_proveedor AS proveedorId,
    COALESCE(u.nombre, 'Renova') AS proveedor
  FROM productos p
  LEFT JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
  LEFT JOIN usuarios u ON u.id_usuario = pr.id_usuario
`;

function formatProduct(row) {
  if (!row) return null;

  return {
    ...row,
    tallas: row.talla
      ? row.talla.split(',').map(size => size.trim())
      : []
  };
}

export const ProductModel = {
  async list({
    search = '',
    category = '',
    available = false,
    providerId = null,
    providerUserId = null
  } = {}) {
    let sql = `${SELECT_PRODUCT} WHERE p.activo = 1`;
    const values = [];

    if (search) {
      sql += ' AND p.nombre LIKE ?';
      values.push(`%${search}%`);
    }

    if (category) {
      sql += ' AND p.categoria = ?';
      values.push(category);
    }

    if (available) {
      sql += ' AND p.stock > 0';
    }

    if (providerId) {
      sql += ' AND p.id_proveedor = ?';
      values.push(providerId);
    }

    if (providerUserId) {
      sql += `
        AND p.id_proveedor = (
          SELECT id_proveedor
          FROM proveedores
          WHERE id_usuario = ?
        )
      `;
      values.push(providerUserId);
    }

    sql += ' ORDER BY p.id_producto DESC';

    const [rows] = await pool.execute(sql, values);
    return rows.map(formatProduct);
  },

  async findById(id, connection = pool) {
    const [rows] = await connection.execute(
      `${SELECT_PRODUCT} WHERE p.id_producto = ?`,
      [id]
    );

    return formatProduct(rows[0]);
  },

  async create(data) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      let supplierId = data.proveedorId || null;

      if (data.proveedorUserId) {
        const [supplierRows] = await connection.execute(
          `SELECT id_proveedor
           FROM proveedores
           WHERE id_usuario = ?`,
          [data.proveedorUserId]
        );

        if (!supplierRows.length) {
          throw httpError(400, 'El proveedor no tiene perfil registrado.');
        }

        supplierId = supplierRows[0].id_proveedor;
      }

      const [result] = await connection.execute(
        `INSERT INTO productos
          (nombre, categoria, talla, color, material, precio,
           precio_anterior, stock, imagen, id_proveedor)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.nombre,
          data.categoria,
          data.tallas.join(','),
          data.color,
          data.material || null,
          data.precio,
          data.antes || null,
          data.stock,
          data.imagen || null,
          supplierId
        ]
      );

      await connection.commit();
      return this.findById(result.insertId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async update(id, data, providerUserId = null) {
    const allowedFields = [
      'nombre',
      'categoria',
      'color',
      'material',
      'precio',
      'antes',
      'stock',
      'imagen'
    ];

    const columnNames = { antes: 'precio_anterior' };
    const fields = [];
    const values = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${columnNames[field] || field} = ?`);
        values.push(data[field]);
      }
    }

    if (data.tallas !== undefined) {
      fields.push('talla = ?');
      values.push(data.tallas.join(','));
    }

    if (fields.length) {
      values.push(id);

      let sql = `
        UPDATE productos
        SET ${fields.join(', ')}
        WHERE id_producto = ?
          AND activo = 1
      `;

      if (providerUserId) {
        sql += `
          AND id_proveedor = (
            SELECT id_proveedor
            FROM proveedores
            WHERE id_usuario = ?
          )
        `;
        values.push(providerUserId);
      }

      await pool.execute(sql, values);
    }

    let checkSql = `
      SELECT id_producto
      FROM productos
      WHERE id_producto = ?
        AND activo = 1
    `;
    const checkValues = [id];

    if (providerUserId) {
      checkSql += `
        AND id_proveedor = (
          SELECT id_proveedor
          FROM proveedores
          WHERE id_usuario = ?
        )
      `;
      checkValues.push(providerUserId);
    }

    const [matches] = await pool.execute(checkSql, checkValues);

    if (!matches.length) {
      return null;
    }

    return this.findById(id);
  },

  async receiveStock(
    id,
    quantity,
    userId,
    providerUserId = null,
    observation = ''
  ) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      let sql = `
        SELECT id_producto
        FROM productos
        WHERE id_producto = ?
          AND activo = 1
        FOR UPDATE
      `;
      const values = [id];

      if (providerUserId) {
        sql = `
          SELECT p.id_producto
          FROM productos p
          INNER JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
          WHERE p.id_producto = ?
            AND p.activo = 1
            AND pr.id_usuario = ?
          FOR UPDATE
        `;
        values.push(providerUserId);
      }

      const [products] = await connection.execute(sql, values);

      if (!products.length) {
        throw httpError(
          404,
          'Producto no encontrado o no pertenece al proveedor autenticado.'
        );
      }

      await connection.execute(
        'UPDATE productos SET stock = stock + ? WHERE id_producto = ?',
        [quantity, id]
      );

      await connection.execute(
        `INSERT INTO movimientos_inventario
          (id_producto, id_usuario, tipo, cantidad, observacion)
         VALUES (?, ?, 'ENTRADA', ?, ?)`,
        [id, userId, quantity, observation || 'Entrada de mercancía']
      );

      await connection.commit();
      return this.findById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async remove(id, providerUserId = null) {
    let sql = `
      UPDATE productos
      SET activo = 0
      WHERE id_producto = ?
        AND activo = 1
    `;
    const values = [id];

    if (providerUserId) {
      sql += `
        AND id_proveedor = (
          SELECT id_proveedor
          FROM proveedores
          WHERE id_usuario = ?
        )
      `;
      values.push(providerUserId);
    }

    const [result] = await pool.execute(sql, values);
    return result.affectedRows > 0;
  }
};
