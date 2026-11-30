import { Router } from 'express';
import { SaleModel } from '../models/sale.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler, httpError } from '../utils.js';

const router = Router();
router.use(authenticate);

router.post('/', authorize('cliente','empleado','administrador'), asyncHandler(async (req, res) => {
  const items = req.body.items;
  const paymentMethod = req.body.metodoPago;
  if (!Array.isArray(items) || !items.length) throw httpError(400, 'La venta debe contener al menos un producto.');
  if (!['efectivo','tarjeta','transferencia'].includes(paymentMethod)) throw httpError(400, 'El método de pago no es válido.');
  const channel = req.body.canal === 'caja' ? 'caja' : 'online';
  const sale = await SaleModel.create({
    userId: req.user.id,
    sellerId: ['empleado','administrador'].includes(req.user.rol) ? req.user.id : null,
    paymentMethod,
    channel,
    items
  });
  res.status(201).json({ success: true, message: 'Venta registrada y stock actualizado.', data: sale });
}));

router.get('/', authorize('administrador','empleado'), asyncHandler(async (req, res) => {
  const data = await SaleModel.list();
  res.json({ success: true, data });
}));

export default router;
