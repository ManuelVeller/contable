const { ZodError } = require('zod');

// Middleware para validar el payload de la solicitud contra un esquema Zod
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const dataToValidate = req[source];
      req[source] = schema.parse(dataToValidate);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issueDetails = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }));

        return res.status(422).json({
          success: false,
          error: 'Error de validación en los datos ingresados',
          code: 422,
          details: issueDetails
        });
      }
      next(error);
    }
  };
}

module.exports = validate;
