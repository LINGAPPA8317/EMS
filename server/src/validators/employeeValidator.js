import { body, param } from 'express-validator';
import { EMPLOYMENT_STATUSES } from '../models/Employee.js';

const addressValidators = [
  body('address').optional().isObject().withMessage('Address must be an object'),
  body('address.street')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Street cannot exceed 120 characters'),
  body('address.city')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage('City cannot exceed 60 characters'),
  body('address.state')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage('State cannot exceed 60 characters'),
  body('address.postalCode')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Postal code cannot exceed 20 characters'),
  body('address.country')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Country cannot exceed 60 characters'),
];

const sharedEmployeeFields = [
  body('employeeId')
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Employee ID must be between 2 and 30 characters')
    .matches(/^[A-Za-z0-9_-]+$/)
    .withMessage('Employee ID may only contain letters, numbers, hyphens, and underscores')
    .toUpperCase(),
  body('phone')
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please provide a valid phone number (7 to 20 characters)'),
  body('department')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Department must be between 2 and 60 characters'),
  body('designation')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Designation must be between 2 and 80 characters'),
  body('joiningDate')
    .notEmpty()
    .withMessage('Joining date is required')
    .isISO8601()
    .withMessage('Joining date must be a valid date (YYYY-MM-DD)'),
  body('employmentStatus')
    .optional()
    .isIn(EMPLOYMENT_STATUSES)
    .withMessage(`Employment status must be one of: ${EMPLOYMENT_STATUSES.join(', ')}`),
  ...addressValidators,
];

export const employeeIdParamValidator = [
  param('id').isMongoId().withMessage('Valid employee record ID is required'),
];

export const createEmployeeValidator = [
  body('userId')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('userId must be a valid MongoDB ID'),
  body('fullName')
    .if(body('userId').isEmpty())
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .if(body('userId').isEmpty())
    .trim()
    .isEmail()
    .withMessage('Valid email address is required')
    .toLowerCase(),
  body('password')
    .if(body('userId').isEmpty())
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
  ...sharedEmployeeFields,
];

export const updateEmployeeValidator = [
  ...employeeIdParamValidator,
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Valid email address is required')
    .toLowerCase(),
  ...sharedEmployeeFields,
];
