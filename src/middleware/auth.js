import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';
import { httpError } from '../utils.js';

export async function authenticate(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;

  if (!token) {
    return next(httpError(401, 'Debes iniciar sesión para continuar.'));
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(httpError(401, 'La sesión no es válida o ha expirado.'));
  }

  try {
    const user = await UserModel.findById(payload.id);

    if (!user || user.estado !== 'Activo') {
      return next(httpError(401, 'La cuenta no está activa. Inicia sesión nuevamente.'));
    }

    req.user = {
      id: user.id,
      nombre: user.nombre,
      rol: user.rol
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return next(httpError(403, 'No tienes permisos para realizar esta operación.'));
    }

    next();
  };
}
