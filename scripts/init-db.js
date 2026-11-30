import dotenv from 'dotenv';
dotenv.config();

import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  allowPublicKeyRetrieval: true,
  multipleStatements: true
});

try {
  const schema = await fs.readFile(
    new URL('../database/schema.sql', import.meta.url),
    'utf8'
  );

  await connection.query(schema);
  console.log('Base de datos y tablas creadas correctamente.');
} finally {
  await connection.end();
}
