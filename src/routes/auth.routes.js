import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';
import { asyncHandler, httpError, requiredString } from '../utils.js';
import { authenticate } from '../middleware/auth.js';
import { REGISTRATION_CODES } from '../config/registration-codes.js';

const router = Router();

router.post('/register', asyncHandler(async (req, res) => {
  const nombre = requiredString(req.body.nombre, 'nombre', 80);
  const apellido = requiredString(req.body.apellido, 'apellido', 80);
  const correo = requiredString(req.body.correo, 'correo', 150).toLowerCase();
  const password = requiredString(req.body.password, 'contraseña', 100);
  const rol = req.body.rol || 'cliente';
  const direccion = requiredString(req.body.direccion, 'dirección', 180);

  if (!['cliente', 'empleado', 'proveedor', 'administrador'].includes(rol)) {
    throw httpError(400, 'El tipo de cuenta no es válido.');
  }

  let cedula = null;

  if (rol !== 'cliente') {
    cedula = requiredString(req.body.cedula, 'cédula', 30);
    const registrationCode = requiredString(req.body.codigoRegistro, 'código de registro', 80);

    if (registrationCode !== REGISTRATION_CODES[rol]) {
      throw httpError(403, 'El código de autorización no es válido para este tipo de cuenta.');
    }

    if (await UserModel.findByNationalId(cedula)) {
      throw httpError(409, 'Ya existe una cuenta registrada con esa cédula.');
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw httpError(400, 'El correo electrónico no es válido.');
  }

  if (password.length < 8) {
    throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.');
  }

  if (await UserModel.findByEmail(correo)) {
    throw httpError(409, 'Ya existe una cuenta con ese correo.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await UserModel.create({
    nombre,
    apellido,
    correo,
    passwordHash,
    rol,
    cedula,
    direccion
  });

  res.status(201).json({
    success: true,
    message: 'Cuenta creada correctamente.',
    data: user
  });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const correo = requiredString(req.body.correo, 'correo', 150).toLowerCase();
  const password = requiredString(req.body.password, 'contraseña', 100);
  const user = await UserModel.findByEmail(correo);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw httpError(401, 'Correo o contraseña incorrectos.');
  }

  if (user.estado !== 'Activo') {
    throw httpError(403, 'La cuenta se encuentra inactiva.');
  }

  const token = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  delete user.password_hash;

  res.json({
    success: true,
    message: 'Inicio de sesión correcto.',
    data: { token, user }
  });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);

  if (!user) {
    throw httpError(404, 'El usuario ya no existe.');
  }

  res.json({ success: true, data: user });
}));

export default router;
