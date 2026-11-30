import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { verifyDatabaseConnection, pool } from './config/database.js';

const port = Number(process.env.PORT || 3000);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Configura JWT_SECRET en .env con al menos 32 caracteres.');
  process.exit(1);
}

try {
  await verifyDatabaseConnection();

  const server = app.listen(port, () => {
    console.log(`Renova disponible en http://localhost:${port}`);
  });

  const shutdown = () => {
    console.log('Cerrando servidor...');

    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('No fue posible iniciar Renova:', error.message);
  await pool.end();
  process.exit(1);
}
