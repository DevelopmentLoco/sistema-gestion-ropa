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
import { notFound, errorHandler } from './middleware/error-handler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/ventas', salesRoutes);

app.get('/api/health', (req, res) => res.json({ success: true, message: 'API Renova disponible.', timestamp: new Date().toISOString() }));
const publicRoot = path.resolve(__dirname, '../');
app.get(['/', '/index.html'], (req, res) => res.sendFile(path.join(publicRoot, 'index.html')));
app.use('/css', express.static(path.join(publicRoot, 'css')));
app.use('/js', express.static(path.join(publicRoot, 'js')));
app.use('/pages', express.static(path.join(publicRoot, 'pages')));
app.use('/assets', express.static(path.join(publicRoot, 'assets')));
app.use('/api', notFound);
app.use(errorHandler);

export default app;
