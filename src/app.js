import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import productRoutes from './routes/products.routes.js';
import salesRoutes from './routes/sales.routes.js';
import customerRoutes from './routes/customers.routes.js';
import { notFound, errorHandler } from './middleware/error-handler.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicRoot = path.resolve(currentDirectory, '../');
const app = express();

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      upgradeInsecureRequests: null
    }
  }
}));

app.use(cors({
  origin: process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map(origin => origin.trim())
    : true
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
  '/api/auth/login',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/ventas', salesRoutes);
app.use('/api/clientes', customerRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Renova disponible.',
    timestamp: new Date().toISOString()
  });
});

// React entrega la página principal compilada; los módulos heredados siguen disponibles.
const reactBuild = path.join(publicRoot, 'dist');
app.use(express.static(reactBuild));

app.get(['/', '/index.html'], (req, res) => {
  const reactEntry = path.join(reactBuild, 'index.html');
  res.sendFile(reactEntry, error => {
    if (error) res.sendFile(path.join(publicRoot, 'index.html'));
  });
});

app.use('/css', express.static(path.join(publicRoot, 'css')));
app.use('/js', express.static(path.join(publicRoot, 'js')));
app.use('/pages', express.static(path.join(publicRoot, 'pages')));
app.use('/assets', express.static(path.join(publicRoot, 'assets')));

app.use('/api', notFound);
app.use(errorHandler);

export default app;
