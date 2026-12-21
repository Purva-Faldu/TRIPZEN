'use strict';

const { AppError } = require('./errorHandler');

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(400, 'Please check the highlighted form fields.', 'VALIDATION_ERROR', details));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { validate };
