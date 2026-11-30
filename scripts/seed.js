import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import { pool } from '../src/config/database.js';

const administrator = {
  nombre: process.env.ADMIN_NAME || 'Administrador',
  apellido: process.env.ADMIN_LASTNAME || 'Renova',
  correo: (process.env.ADMIN_EMAIL || 'admin@renova.local').toLowerCase(),
  password: process.env.ADMIN_PASSWORD
};

if (!administrator.password || administrator.password.length < 12) {
  console.error('Configura ADMIN_PASSWORD en .env con al menos 12 caracteres.');
  process.exit(1);
}

const sampleProducts = [
  [
    'Camiseta Básica',
    'Hombre',
    'S,M,L,XL',
    'Rojo',
    'Algodón',
    150000,
    190000,
    20,
    '/assets/images/camiseta-basica.svg'
  ],
  [
    'Vestido Floral',
    'Mujer',
    'S,M,L,XL',
    'Verde',
    'Poliéster',
    320000,
    390000,
    12,
    '/assets/images/vestido-floral.svg'
  ],
  [
    'Jeans Slim',
    'Hombre',
    '28,30,32,34',
    'Azul',
    'Denim',
    280000,
    340000,
    18,
    '/assets/images/jeans-slim.svg'
  ],
  [
    'Chaqueta Denim',
    'Unisex',
    'S,M,L,XL',
    'Azul',
    'Denim',
    490000,
    560000,
    8,
    '/assets/images/chaqueta-denim.svg'
  ],
  [
    'Blusa Elegante',
    'Mujer',
    'S,M,L',
    'Naranja',
    'Viscosa',
    220000,
    275000,
    15,
    '/assets/images/blusa-elegante.svg'
  ],
  [
    'Sudadera con Capucha',
    'Unisex',
    'S,M,L,XL',
    'Gris',
    'Algodón',
    260000,
    310000,
    10,
    '/assets/images/sudadera-capucha.svg'
  ],
  [
    'Falda Midi',
    'Mujer',
    'S,M,L',
    'Rosa',
    'Algodón',
    240000,
    295000,
    9,
    '/assets/images/falda-midi.svg'
  ],
  [
    'Camisa Formal',
    'Hombre',
    'S,M,L,XL',
    'Blanco',
    'Algodón',
    300000,
    360000,
    14,
    '/assets/images/camisa-formal.svg'
  ]
];

try {
  const [existingAdministrators] = await pool.execute(
    'SELECT id_usuario FROM usuarios WHERE correo = ?',
    [administrator.correo]
  );

  if (!existingAdministrators.length) {
    const passwordHash = await bcrypt.hash(administrator.password, 12);

    await pool.execute(
      `INSERT INTO usuarios
        (nombre, apellido, correo, password_hash, rol, estado)
       VALUES (?, ?, ?, ?, 'administrador', 'Activo')`,
      [
        administrator.nombre,
        administrator.apellido,
        administrator.correo,
        passwordHash
      ]
    );

    console.log(`Administrador creado: ${administrator.correo}`);
  } else {
    console.log('El administrador inicial ya existe; no se modificó.');
  }

  const [productCount] = await pool.execute(
    'SELECT COUNT(*) AS total FROM productos'
  );

  if (Number(productCount[0].total) === 0) {
    for (const product of sampleProducts) {
      await pool.execute(
        `INSERT INTO productos
          (nombre, categoria, talla, color, material, precio,
           precio_anterior, stock, imagen)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        product
      );
    }

    console.log('Productos de demostración insertados.');
  }
} finally {
  await pool.end();
}
