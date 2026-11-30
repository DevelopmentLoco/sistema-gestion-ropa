import { pool } from '../config/database.js';

export const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT id_usuario AS id, nombre, apellido, cedula, direccion, correo, password_hash, rol, estado
       FROM usuarios WHERE correo = ? LIMIT 1`, [email]
    );
    return rows[0] || null;
  },
  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id_usuario AS id, nombre, apellido, cedula, direccion, correo, rol, estado, fecha_creacion
       FROM usuarios WHERE id_usuario = ?`, [id]
    );
    return rows[0] || null;
  },
  async list({ search = '', role = '' } = {}) {
    let sql = `SELECT id_usuario AS id, nombre, apellido, cedula, direccion, correo, rol, estado, fecha_creacion FROM usuarios WHERE 1=1`;
    const values = [];
    if (search) { sql += ` AND (nombre LIKE ? OR apellido LIKE ? OR correo LIKE ?)`; values.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (role) { sql += ` AND rol = ?`; values.push(role); }
    sql += ' ORDER BY id_usuario DESC';
    const [rows] = await pool.execute(sql, values);
    return rows;
  },
  async create(data) {
    const [result] = await pool.execute(
      `INSERT INTO usuarios (nombre, apellido, cedula, direccion, correo, password_hash, rol, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.nombre, data.apellido, data.cedula || null, data.direccion || null, data.correo, data.passwordHash, data.rol || 'cliente', data.estado || 'Activo']
    );
    if ((data.rol || 'cliente') === 'proveedor') {
      await pool.execute(
        'INSERT INTO proveedores (id_usuario, nombre_empresa) VALUES (?, ?)',
        [result.insertId, data.nombreEmpresa || `Proveedor ${data.nombre}`]
      );
    }
    return this.findById(result.insertId);
  },
  async update(id, data) {
    const fields = [];
    const values = [];
    for (const key of ['nombre', 'apellido', 'cedula', 'direccion', 'correo', 'rol', 'estado']) {
      if (data[key] !== undefined) { fields.push(`${key} = ?`); values.push(data[key] || null); }
    }
    if (data.passwordHash) { fields.push('password_hash = ?'); values.push(data.passwordHash); }
    if (!fields.length) return this.findById(id);
    values.push(id);
    await pool.execute(`UPDATE usuarios SET ${fields.join(', ')} WHERE id_usuario = ?`, values);
    if (data.rol === 'proveedor') {
      const [profiles] = await pool.execute('SELECT id_proveedor FROM proveedores WHERE id_usuario = ?', [id]);
      if (!profiles.length) {
        const user = await this.findById(id);
        await pool.execute('INSERT INTO proveedores (id_usuario, nombre_empresa) VALUES (?, ?)', [id, `Proveedor ${user.nombre}`]);
      }
    }
    return this.findById(id);
  },
  async remove(id) {
    const [result] = await pool.execute('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
    return result.affectedRows > 0;
  }
};
