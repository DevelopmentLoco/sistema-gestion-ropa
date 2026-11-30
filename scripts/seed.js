import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/database.js';

const admin = {
  nombre: process.env.ADMIN_NAME || 'Administrador',
  apellido: process.env.ADMIN_LASTNAME || 'Renova',
  correo: (process.env.ADMIN_EMAIL || 'admin@renova.local').toLowerCase(),
  password: process.env.ADMIN_PASSWORD || 'AdminRenova2026!'
};
try {
  const [found] = await pool.execute('SELECT id_usuario FROM usuarios WHERE correo = ?', [admin.correo]);
  if (!found.length) {
    const hash = await bcrypt.hash(admin.password, 12);
    await pool.execute(
      `INSERT INTO usuarios (nombre, apellido, correo, password_hash, rol, estado)
       VALUES (?, ?, ?, ?, 'administrador', 'Activo')`,
      [admin.nombre, admin.apellido, admin.correo, hash]
    );
    console.log(`Administrador creado: ${admin.correo}`);
  } else {
    console.log('El administrador inicial ya existe; no se modificó.');
  }

  const [products] = await pool.execute('SELECT COUNT(*) AS total FROM productos');
  if (products[0].total === 0) {
    const samples = [
      ['Camiseta Básica','Hombre','S,M,L,XL','Rojo','Algodón',15,25,20,'/assets/images/camiseta-basica.svg'],
      ['Vestido Floral','Mujer','S,M,L,XL','Verde','Poliéster',32,45,12,'/assets/images/vestido-floral.svg'],
      ['Jeans Slim','Hombre','28,30,32,34','Azul','Denim',28,40,18,'/assets/images/jeans-slim.svg'],
      ['Chaqueta Denim','Unisex','S,M,L,XL','Azul','Denim',49,70,8,'/assets/images/chaqueta-denim.svg'],
      ['Blusa Elegante','Mujer','S,M,L','Naranja','Viscosa',22,34,15,'/assets/images/blusa-elegante.svg'],
      ['Sudadera con Capucha','Unisex','S,M,L,XL','Gris','Algodón',26,36,10,'/assets/images/sudadera-capucha.svg'],
      ['Falda Midi','Mujer','S,M,L','Rosa','Algodón',24,33,9,'/assets/images/falda-midi.svg'],
      ['Camisa Formal','Hombre','S,M,L,XL','Blanco','Algodón',30,42,14,'/assets/images/camisa-formal.svg']
    ];
    for (const p of samples) {
      await pool.execute(
        `INSERT INTO productos (nombre,categoria,talla,color,material,precio,precio_anterior,stock,imagen)
         VALUES (?,?,?,?,?,?,?,?,?)`, p
      );
    }
    console.log('Productos de demostración insertados.');
  }
} finally {
  await pool.end();
}
