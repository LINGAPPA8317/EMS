import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';

/**
 * Checks express-validator results and returns structured field errors if validation fails.
 */
export const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return sendError(res, {
    statusCode: 400,
    message: formattedErrors[0]?.message || 'Validation failed',
    errors: formattedErrors,
  });
};
