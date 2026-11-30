export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || (
    error.code === 'ER_DUP_ENTRY' ? 409 : 500
  );

  const message = error.code === 'ER_DUP_ENTRY'
    ? 'Ya existe un registro con uno de los datos únicos proporcionados.'
    : status === 500
      ? 'Ocurrió un error interno del servidor.'
      : error.message;

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({
    success: false,
    message
  });
}
