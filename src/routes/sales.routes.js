import { Router } from 'express';
import { SaleModel } from '../models/sale.model.js';
import { UserModel } from '../models/user.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler, httpError, parseId, requiredString } from '../utils.js';

const router = Router();
router.use(authenticate);

router.get('/mis-compras', authorize('cliente'), asyncHandler(async (req, res) => {
  const data = await SaleModel.listByUser(req.user.id);
  res.json({ success: true, data });
}));

router.get('/reportes/empleado', authorize('empleado', 'administrador'), asyncHandler(async (req, res) => {
  const data = await SaleModel.employeeSummary(req.user.id);
  res.json({ success: true, data });
}));

router.get('/reportes/resumen', authorize('administrador'), asyncHandler(async (req, res) => {
  const data = await SaleModel.summary();
  res.json({ success: true, data });
}));

router.get('/devoluciones', authorize('administrador'), asyncHandler(async (req, res) => {
  const data = await SaleModel.listReturnRequests();
  res.json({ success: true, data });
}));

router.put('/devoluciones/:id', authorize('administrador'), asyncHandler(async (req, res) => {
  const status = req.body.estado;
  if (!['Aprobada', 'Rechazada'].includes(status)) {
    throw httpError(400, 'El estado de la solicitud no es válido.');
  }

  const data = await SaleModel.resolveReturnRequest(
    parseId(req.params.id),
    status,
    req.user.id
  );

  res.json({
    success: true,
    message: status === 'Aprobada'
      ? 'Devolución aprobada y stock restablecido.'
      : 'Solicitud de devolución rechazada.',
    data
  });
}));

router.post('/:id/devoluciones', authorize('cliente'), asyncHandler(async (req, res) => {
  const invoiceId = parseId(req.params.id);
  const reason = requiredString(req.body.motivo, 'motivo', 500);
  const data = await SaleModel.createReturnRequest(invoiceId, req.user.id, reason);

  res.status(201).json({
    success: true,
    message: 'Solicitud de devolución registrada.',
    data
  });
}));

router.get('/', authorize('administrador', 'empleado'), asyncHandler(async (req, res) => {
  const data = await SaleModel.list();
  res.json({ success: true, data });
}));

router.post('/', authorize('cliente', 'empleado', 'administrador'), asyncHandler(async (req, res) => {
  const items = req.body.items;
  const paymentMethod = req.body.metodoPago;

  if (!Array.isArray(items) || !items.length) {
    throw httpError(400, 'La venta debe contener al menos un producto.');
  }

  if (!['efectivo', 'tarjeta', 'transferencia'].includes(paymentMethod)) {
    throw httpError(400, 'El método de pago no es válido.');
  }

  const channel = req.body.canal === 'caja' ? 'caja' : 'online';
  const isStaff = ['empleado', 'administrador'].includes(req.user.rol);
  let customerId = req.user.id;

  if (isStaff) {
    if (req.body.clienteId) {
      customerId = parseId(req.body.clienteId);
      const customer = await UserModel.findById(customerId);

      if (!customer || customer.rol !== 'cliente' || customer.estado !== 'Activo') {
        throw httpError(400, 'Selecciona un cliente activo para registrar la venta.');
      }
    } else if (channel === 'caja') {
      customerId = await UserModel.getOrCreateWalkInCustomer();
    } else {
      throw httpError(400, 'Selecciona un cliente para registrar la venta.');
    }
  }

  const sale = await SaleModel.create({
    userId: customerId,
    sellerId: isStaff ? req.user.id : null,
    paymentMethod,
    channel,
    items
  });

  res.status(201).json({
    success: true,
    message: 'Venta registrada y stock actualizado.',
    data: sale
  });
}));

router.get('/:id', authorize('cliente', 'empleado', 'administrador'), asyncHandler(async (req, res) => {
  const invoice = await SaleModel.findById(parseId(req.params.id));

  if (!invoice) {
    throw httpError(404, 'Factura no encontrada.');
  }

  if (req.user.rol === 'cliente' && invoice.userId !== req.user.id) {
    throw httpError(403, 'No tienes permiso para consultar esta factura.');
  }

  res.json({ success: true, data: invoice });
}));

export default router;
