import { Router } from 'express';
import { ProductModel } from '../models/product.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  asyncHandler,
  httpError,
  parseId,
  requiredString
} from '../utils.js';

const router = Router();

router.get('/mis-productos', authenticate, authorize('proveedor'), asyncHandler(async (req, res) => {
  const data = await ProductModel.list({ providerUserId: req.user.id });
  res.json({ success: true, data });
}));

router.get('/', asyncHandler(async (req, res) => {
  const data = await ProductModel.list({
    search: String(req.query.search || '').trim().slice(0, 120),
    category: String(req.query.categoria || '').trim(),
    available: req.query.disponible === 'true'
  });

  res.json({ success: true, data });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await ProductModel.findById(parseId(req.params.id));

  if (!product || product.activo === 0) {
    throw httpError(404, 'Producto no encontrado.');
  }

  res.json({ success: true, data: product });
}));

router.post('/', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const nombre = requiredString(req.body.nombre, 'nombre', 120);
  const categoria = requiredString(req.body.categoria, 'categoría', 60);
  const color = requiredString(req.body.color, 'color', 50);
  const tallas = Array.isArray(req.body.tallas)
    ? req.body.tallas
    : String(req.body.tallas || '').split(',');

  if (!['Hombre', 'Mujer', 'Unisex'].includes(categoria)) {
    throw httpError(400, 'La categoría debe ser Hombre, Mujer o Unisex.');
  }

  if (!tallas.length || tallas.length > 20 || tallas.some(size => !String(size).trim())) {
    throw httpError(400, 'Debes indicar entre 1 y 20 tallas válidas.');
  }

  const precio = Number(req.body.precio);
  const stock = Number(req.body.stock);

  if (!Number.isFinite(precio) || precio <= 0) {
    throw httpError(400, 'El precio debe ser un número mayor que cero.');
  }

  if (!Number.isInteger(stock) || stock < 0) {
    throw httpError(400, 'El stock debe ser un entero igual o mayor que cero.');
  }

  if (
    req.body.imagen &&
    (typeof req.body.imagen !== 'string' || req.body.imagen.length > 450000)
  ) {
    throw httpError(400, 'La imagen supera el tamaño permitido.');
  }

  const providerUserId = req.user.rol === 'proveedor' ? req.user.id : null;
  const data = await ProductModel.create({
    ...req.body,
    nombre,
    categoria,
    color,
    tallas: tallas.map(size => String(size).trim().toUpperCase()),
    precio,
    stock,
    proveedorUserId,
    proveedorId: req.user.rol === 'administrador'
      ? req.body.proveedorId || null
      : null
  });

  res.status(201).json({
    success: true,
    message: 'Producto registrado.',
    data
  });
}));

router.put('/:id', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = { ...req.body };

  for (const field of ['nombre', 'categoria', 'color']) {
    if (data[field] !== undefined) {
      data[field] = requiredString(
        data[field],
        field,
        field === 'nombre' ? 120 : 60
      );
    }
  }

  if (data.categoria && !['Hombre', 'Mujer', 'Unisex'].includes(data.categoria)) {
    throw httpError(400, 'La categoría debe ser Hombre, Mujer o Unisex.');
  }

  if (data.precio !== undefined) {
    data.precio = Number(data.precio);

    if (!Number.isFinite(data.precio) || data.precio <= 0) {
      throw httpError(400, 'El precio debe ser un número mayor que cero.');
    }
  }

  if (data.stock !== undefined) {
    data.stock = Number(data.stock);

    if (!Number.isInteger(data.stock) || data.stock < 0) {
      throw httpError(400, 'El stock no puede ser negativo.');
    }
  }

  if (data.tallas !== undefined) {
    data.tallas = (Array.isArray(data.tallas) ? data.tallas : String(data.tallas).split(','))
      .map(size => String(size).trim().toUpperCase())
      .filter(Boolean);

    if (!data.tallas.length || data.tallas.length > 20) {
      throw httpError(400, 'Debes indicar entre 1 y 20 tallas válidas.');
    }
  }

  if (
    data.imagen !== undefined &&
    (typeof data.imagen !== 'string' || data.imagen.length > 450000)
  ) {
    throw httpError(400, 'La imagen supera el tamaño permitido.');
  }

  const providerUserId = req.user.rol === 'proveedor' ? req.user.id : null;
  const updated = await ProductModel.update(id, data, providerUserId);

  if (!updated) {
    throw httpError(404, 'Producto no encontrado o no pertenece al proveedor autenticado.');
  }

  res.json({
    success: true,
    message: 'Producto actualizado.',
    data: updated
  });
}));

router.post('/:id/entradas', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const quantity = Number(req.body.cantidad);
  const observation = String(req.body.observacion || '').trim();

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
    throw httpError(400, 'La cantidad de entrada debe ser un entero mayor que cero.');
  }

  if (observation.length > 255) {
    throw httpError(400, 'La observación no puede superar 255 caracteres.');
  }

  const providerUserId = req.user.rol === 'proveedor' ? req.user.id : null;
  const data = await ProductModel.receiveStock(
    id,
    quantity,
    req.user.id,
    providerUserId,
    observation
  );

  res.json({
    success: true,
    message: 'Entrada de inventario registrada.',
    data
  });
}));

router.delete('/:id', authenticate, authorize('administrador', 'proveedor'), asyncHandler(async (req, res) => {
  const providerUserId = req.user.rol === 'proveedor' ? req.user.id : null;
  const removed = await ProductModel.remove(
    parseId(req.params.id),
    providerUserId
  );

  if (!removed) {
    throw httpError(404, 'Producto no encontrado o no pertenece al proveedor autenticado.');
  }

  res.json({
    success: true,
    message: 'Producto retirado del catálogo.'
  });
}));

export default router;
