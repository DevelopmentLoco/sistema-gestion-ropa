import { Router } from 'express';
import { ProductModel } from '../models/product.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler, httpError, parseId, requiredString } from '../utils.js';

const router = Router();

router.get('/mis-productos', authenticate, authorize('proveedor'), asyncHandler(async (req, res) => {
  const data = await ProductModel.list({ providerUserId: req.user.id });
  res.json({ success: true, data });
}));

router.get('/', asyncHandler(async (req, res) => {
  const data = await ProductModel.list({
    search: req.query.search || '',
    category: req.query.categoria || '',
    available: req.query.disponible === 'true'
  });
  res.json({ success: true, data });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await ProductModel.findById(parseId(req.params.id));
  if (!product || product.activo === 0) throw httpError(404, 'Producto no encontrado.');
  res.json({ success: true, data: product });
}));

router.post('/', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const nombre = requiredString(req.body.nombre, 'nombre', 120);
  const categoria = requiredString(req.body.categoria, 'categoría', 60);
  const color = requiredString(req.body.color, 'color', 50);
  const tallas = Array.isArray(req.body.tallas) ? req.body.tallas : String(req.body.tallas || '').split(',');
  if (!tallas.length || tallas.some(t => !String(t).trim())) throw httpError(400, 'Debes indicar al menos una talla.');
  const precio = Number(req.body.precio), stock = Number(req.body.stock);
  if (!Number.isFinite(precio) || precio <= 0 || !Number.isInteger(stock) || stock < 0) throw httpError(400, 'Precio o stock no válido.');
  const providerUserId = req.user.rol === 'proveedor' ? req.user.id : null;
  const data = await ProductModel.create({ ...req.body, nombre, categoria, color, tallas: tallas.map(t => String(t).trim().toUpperCase()), precio, stock, proveedorUserId: providerUserId, proveedorId: req.body.proveedorId || null });
  res.status(201).json({ success: true, message: 'Producto registrado.', data });
}));

router.put('/:id', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = { ...req.body };
  if (data.precio !== undefined && Number(data.precio) <= 0) throw httpError(400, 'El precio debe ser mayor que cero.');
  if (data.stock !== undefined && (!Number.isInteger(Number(data.stock)) || Number(data.stock) < 0)) throw httpError(400, 'El stock no puede ser negativo.');
  if (data.tallas !== undefined && !Array.isArray(data.tallas)) data.tallas = String(data.tallas).split(',').map(t => t.trim());
  const providerId = req.user.rol === 'proveedor' ? req.user.id : null;
  const updated = await ProductModel.update(id, data, providerId);
  if (!updated) throw httpError(404, 'Producto no encontrado o no pertenece al proveedor autenticado.');
  res.json({ success: true, message: 'Producto actualizado.', data: updated });
}));

router.delete('/:id', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const providerId = req.user.rol === 'proveedor' ? req.user.id : null;
  const removed = await ProductModel.remove(parseId(req.params.id), providerId);
  if (!removed) throw httpError(404, 'Producto no encontrado o no pertenece al proveedor autenticado.');
  res.json({ success: true, message: 'Producto eliminado del catálogo.' });
}));

export default router;
