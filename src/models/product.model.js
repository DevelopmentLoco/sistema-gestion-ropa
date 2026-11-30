import { pool } from '../config/database.js';

const SELECT_PRODUCT = `
 SELECT p.id_producto AS id, p.nombre, p.categoria, p.talla, p.color, p.material,
        p.precio, p.precio_anterior AS antes, p.stock, p.imagen, p.activo,
        p.id_proveedor AS proveedorId,
        COALESCE(u.nombre, 'Renova') AS proveedor
 FROM productos p
 LEFT JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
 LEFT JOIN usuarios u ON u.id_usuario = pr.id_usuario`;

export const ProductModel = {
  async list({ search = '', category = '', available = false, providerId = null, providerUserId = null } = {}) {
    let sql = SELECT_PRODUCT + ' WHERE p.activo = 1';
    const values = [];
    if (search) { sql += ' AND p.nombre LIKE ?'; values.push(`%${search}%`); }
    if (category) { sql += ' AND p.categoria = ?'; values.push(category); }
    if (available) sql += ' AND p.stock > 0';
    if (providerId) { sql += ' AND p.id_proveedor = ?'; values.push(providerId); }
    if (providerUserId) { sql += ' AND p.id_proveedor = (SELECT id_proveedor FROM proveedores WHERE id_usuario = ?)'; values.push(providerUserId); }
    sql += ' ORDER BY p.id_producto DESC';
    const [rows] = await pool.execute(sql, values);
    return rows.map(row => ({ ...row, tallas: row.talla ? row.talla.split(',').map(x => x.trim()) : [] }));
  },
  async findById(id, connection = pool) {
    const [rows] = await connection.execute(SELECT_PRODUCT + ' WHERE p.id_producto = ?', [id]);
    if (!rows[0]) return null;
    return { ...rows[0], tallas: rows[0].talla ? rows[0].talla.split(',').map(x => x.trim()) : [] };
  },
  async create(data) {
    let supplierId = data.proveedorId || null;
    if (data.proveedorUserId) {
      const [supplierRows] = await pool.execute('SELECT id_proveedor FROM proveedores WHERE id_usuario = ?', [data.proveedorUserId]);
      if (!supplierRows[0]) throw new Error('El proveedor no tiene perfil de proveedor registrado.');
      supplierId = supplierRows[0].id_proveedor;
    }
    const [result] = await pool.execute(
      `INSERT INTO productos (nombre,categoria,talla,color,material,precio,precio_anterior,stock,imagen,id_proveedor)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [data.nombre, data.categoria, data.tallas.join(','), data.color, data.material || null,
       data.precio, data.antes || null, data.stock, data.imagen || null, supplierId]
    );
    return this.findById(result.insertId);
  },
  async update(id, data, providerUserId = null) {
    const allowed = ['nombre','categoria','color','material','precio','antes','stock','imagen'];
    const columns = { antes: 'precio_anterior' };
    const fields = [], values = [];
    for (const key of allowed) {
      if (data[key] !== undefined) { fields.push(`${columns[key] || key} = ?`); values.push(data[key]); }
    }
    if (data.tallas !== undefined) { fields.push('talla = ?'); values.push(data.tallas.join(',')); }
    if (!fields.length) return this.findById(id);
    values.push(id);
    let sql = `UPDATE productos SET ${fields.join(', ')} WHERE id_producto = ?`;
    if (providerUserId) { sql += ' AND id_proveedor = (SELECT id_proveedor FROM proveedores WHERE id_usuario = ?)'; values.push(providerUserId); }
    const [result] = await pool.execute(sql, values);
    if (!result.affectedRows) return null;
    return this.findById(id);
  },
  async remove(id, providerUserId = null) {
    let sql = 'UPDATE productos SET activo = 0 WHERE id_producto = ?';
    const values = [id];
    if (providerUserId) { sql += ' AND id_proveedor = (SELECT id_proveedor FROM proveedores WHERE id_usuario = ?)'; values.push(providerUserId); }
    const [result] = await pool.execute(sql, values);
    return result.affectedRows > 0;
  }
};
