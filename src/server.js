import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import { verifyDatabaseConnection, pool } from './config/database.js';

const port = Number(process.env.PORT || 3000);
try {
  await verifyDatabaseConnection();
  const server = app.listen(port, () => console.log(`Renova disponible en http://localhost:${port}`));
  const shutdown = async () => {
    console.log('Cerrando servidor...');
    server.close(async () => { await pool.end(); process.exit(0); });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('No fue posible iniciar Renova:', error.message);
  process.exit(1);
}
