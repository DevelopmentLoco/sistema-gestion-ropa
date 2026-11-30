import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler, httpError, parseId, requiredString } from '../utils.js';

const router = Router();
router.use(authenticate, authorize('administrador'));

router.get('/', asyncHandler(async (req, res) => {
  const data = await UserModel.list({ search: req.query.search || '', role: req.query.rol || '' });
  res.json({ success: true, data });
}));

router.post('/', asyncHandler(async (req, res) => {
  const nombre = requiredString(req.body.nombre, 'nombre', 80);
  const apellido = requiredString(req.body.apellido, 'apellido', 80);
  const correo = requiredString(req.body.correo, 'correo', 150).toLowerCase();
  const password = requiredString(req.body.password, 'contraseña', 100);
  const rol = req.body.rol || 'cliente';
  if (!['cliente','empleado','administrador','proveedor'].includes(rol)) throw httpError(400, 'El rol no es válido.');
  if (password.length < 8) throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.');
  if (await UserModel.findByEmail(correo)) throw httpError(409, 'El correo ya está registrado.');
  const data = await UserModel.create({ nombre, apellido, correo, rol, passwordHash: await bcrypt.hash(password, 12), cedula: req.body.cedula, direccion: req.body.direccion });
  res.status(201).json({ success: true, message: 'Usuario creado.', data });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === req.user.id && req.body.estado === 'Inactivo') throw httpError(400, 'No puedes desactivar tu propia cuenta.');
  const data = { ...req.body };
  delete data.password;
  delete data.passwordHash;
  if (data.rol && !['cliente','empleado','administrador','proveedor'].includes(data.rol)) throw httpError(400, 'El rol no es válido.');
  if (req.body.password) {
    if (req.body.password.length < 8) throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.');
    data.passwordHash = await bcrypt.hash(req.body.password, 12);
  }
  const updated = await UserModel.update(id, data);
  if (!updated) throw httpError(404, 'Usuario no encontrado.');
  res.json({ success: true, message: 'Usuario actualizado.', data: updated });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === req.user.id) throw httpError(400, 'No puedes eliminar tu propia cuenta.');
  const removed = await UserModel.remove(id);
  if (!removed) throw httpError(404, 'Usuario no encontrado.');
  res.json({ success: true, message: 'Usuario eliminado.' });
}));

export default router;
