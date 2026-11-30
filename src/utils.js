export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw httpError(400, 'El identificador no es válido.');
  return id;
}

export function requiredString(value, field, max = 150) {
  if (typeof value !== 'string' || !value.trim()) throw httpError(400, `El campo ${field} es obligatorio.`);
  const result = value.trim();
  if (result.length > max) throw httpError(400, `El campo ${field} supera ${max} caracteres.`);
  return result;
}
