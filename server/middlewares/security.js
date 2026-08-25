const rateLimit = require('express-rate-limit');

// Rate Limiter para prevenir ataques de fuerza bruta y denegación de servicio (DoS)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200, // Máximo 200 solicitudes por IP en la ventana
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Demasiadas solicitudes enviadas desde esta dirección IP, intente nuevamente más tarde',
    code: 429
  }
});

// Limiter más estricto para fichajes de horario
const clockLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 10, // Máximo 10 peticiones de fichado por minuto
  message: {
    success: false,
    error: 'Demasiados intentos de fichado de jornada en poco tiempo',
    code: 429
  }
});

module.exports = { apiLimiter, clockLimiter };
