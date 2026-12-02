import { pool } from '../config/database.js';

export const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT id_usuario AS id, nombre, apellido, cedula, direccion,
              correo, password_hash, rol, estado
       FROM usuarios
       WHERE correo = ?
       LIMIT 1`,
      [email]
    );

    return rows[0] || null;
  },

  async findByNationalId(cedula) {
    const [rows] = await pool.execute(
      'SELECT id_usuario AS id FROM usuarios WHERE cedula = ? LIMIT 1',
      [cedula]
    );

    return rows[0] || null;
  },

  async getOrCreateWalkInCustomer() {
    const email = 'cliente.mostrador@renova.local';
    await pool.execute(
      `INSERT IGNORE INTO usuarios
        (nombre, apellido, correo, password_hash, rol, estado)
       VALUES ('Cliente', 'de mostrador', ?, '!NO_LOGIN!', 'cliente', 'Inactivo')`,
      [email]
    );

    const [customers] = await pool.execute(
      'SELECT id_usuario AS id FROM usuarios WHERE correo = ? LIMIT 1',
      [email]
    );

    return customers[0].id;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id_usuario AS id, nombre, apellido, cedula, direccion,
              correo, rol, estado, fecha_creacion
       FROM usuarios
       WHERE id_usuario = ?`,
      [id]
    );

    return rows[0] || null;
  },

  async list({ search = '', role = '' } = {}) {
    let sql = `
      SELECT id_usuario AS id, nombre, apellido, cedula, direccion,
             correo, rol, estado, fecha_creacion
      FROM usuarios
      WHERE correo <> 'cliente.mostrador@renova.local'
    `;

    const values = [];

    if (search) {
      sql += `
        AND (
          nombre LIKE ?
          OR apellido LIKE ?
          OR correo LIKE ?
        )
      `;
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      sql += ' AND rol = ?';
      values.push(role);
    }

    sql += ' ORDER BY id_usuario DESC';

    const [rows] = await pool.execute(sql, values);
    return rows;
  },

  async listCustomers(search = '') {
    const [rows] = await pool.execute(
      `SELECT id_usuario AS id, nombre, apellido, correo
       FROM usuarios
       WHERE rol = 'cliente'
         AND estado = 'Activo'
         AND (
           nombre LIKE ?
           OR apellido LIKE ?
           OR correo LIKE ?
         )
       ORDER BY nombre, apellido
       LIMIT 100`,
      [`%${search}%`, `%${search}%`, `%${search}%`]
    );

    return rows;
  },

  async create(data) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.execute(
        `INSERT INTO usuarios
          (nombre, apellido, cedula, direccion, correo,
           password_hash, rol, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.nombre,
          data.apellido,
          data.cedula || null,
          data.direccion || null,
          data.correo,
          data.passwordHash,
          data.rol || 'cliente',
          data.estado || 'Activo'
        ]
      );

      if ((data.rol || 'cliente') === 'proveedor') {
        await connection.execute(
          `INSERT INTO proveedores (id_usuario, nombre_empresa)
           VALUES (?, ?)`,
          [
            result.insertId,
            data.nombreEmpresa || `Proveedor ${data.nombre}`
          ]
        );
      }

      await connection.commit();
      return this.findById(result.insertId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async update(id, data) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const fields = [];
      const values = [];
      const allowedFields = [
        'nombre',
        'apellido',
        'cedula',
        'direccion',
        'correo',
        'rol',
        'estado'
      ];

      for (const field of allowedFields) {
        if (data[field] !== undefined) {
          fields.push(`${field} = ?`);
          values.push(data[field] || null);
        }
      }

      if (data.passwordHash) {
        fields.push('password_hash = ?');
        values.push(data.passwordHash);
      }

      if (fields.length) {
        values.push(id);

        await connection.execute(
          `UPDATE usuarios
           SET ${fields.join(', ')}
           WHERE id_usuario = ?`,
          values
        );

        const [existingUsers] = await connection.execute(
          'SELECT id_usuario FROM usuarios WHERE id_usuario = ?',
          [id]
        );

        if (!existingUsers.length) {
          await connection.rollback();
          return null;
        }
      }

      if (data.rol === 'proveedor') {
        const [profiles] = await connection.execute(
          'SELECT id_proveedor FROM proveedores WHERE id_usuario = ?',
          [id]
        );

        if (!profiles.length) {
          const [users] = await connection.execute(
            'SELECT nombre FROM usuarios WHERE id_usuario = ?',
            [id]
          );

          if (users.length) {
            await connection.execute(
              `INSERT INTO proveedores (id_usuario, nombre_empresa)
               VALUES (?, ?)`,
              [id, `Proveedor ${users[0].nombre}`]
            );
          }
        }
      }

      await connection.commit();
      return this.findById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async remove(id) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [users] = await connection.execute(
        'SELECT id_usuario FROM usuarios WHERE id_usuario = ? FOR UPDATE',
        [id]
      );

      if (!users.length) {
        await connection.rollback();
        return false;
      }

      // Elimina primero los registros dependientes para respetar las FK.
      await connection.execute(
        `DELETE FROM solicitudes_devolucion
         WHERE id_usuario = ?
            OR id_factura IN (
              SELECT id_factura FROM facturas_venta WHERE id_usuario = ?
            )`,
        [id, id]
      );

      await connection.execute(
        'DELETE FROM facturas_venta WHERE id_usuario = ?',
        [id]
      );

      await connection.execute(
        'DELETE FROM movimientos_inventario WHERE id_usuario = ?',
        [id]
      );

      await connection.execute(
        'DELETE FROM usuarios WHERE id_usuario = ?',
        [id]
      );

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};
