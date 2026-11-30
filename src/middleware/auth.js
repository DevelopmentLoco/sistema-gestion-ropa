import jwt from 'jsonwebtoken';
import { httpError } from '../utils.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(httpError(401, 'Debes iniciar sesión para continuar.'));
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(httpError(401, 'La sesión no es válida o ha expirado.'));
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
