const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Demasiadas solicitudes enviadas desde esta dirección IP, intente nuevamente más tarde',
    code: 429
  }
});

const clockLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: 'Demasiados intentos de fichado de jornada en poco tiempo',
    code: 429
  }
});

module.exports = { apiLimiter, clockLimiter };
