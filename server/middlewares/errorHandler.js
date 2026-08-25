// Middleware Global Centralizado para Manejo de Errores
function errorHandler(err, req, res, next) {
  console.error('🔥 Error Backend no capturado:', err);

  const statusCode = err.statusCode || err.code || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // Ocultar stack traces y errores de sintaxis SQL en producción para evitar fugas de seguridad
  const errorMessage = isProduction && statusCode === 500
    ? 'Ha ocurrido un error interno en el servidor'
    : err.message || 'Error no especificado';

  res.status(typeof statusCode === 'number' ? statusCode : 500).json({
    success: false,
    error: errorMessage,
    code: typeof statusCode === 'number' ? statusCode : 500,
    ...(isProduction ? {} : { stack: err.stack })
  });
}

module.exports = errorHandler;
