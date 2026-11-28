import { body, param } from 'express-validator';
import { ALL_ROLES } from '../config/roles.js';

export const createUserValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
  body('role')
    .optional()
    .isIn(ALL_ROLES)
    .withMessage(`Role must be one of: ${ALL_ROLES.join(', ')}`),
];

export const updateUserRoleValidator = [
  param('id').isMongoId().withMessage('Valid user ID is required'),
  body('role')
    .isIn(ALL_ROLES)
    .withMessage(`Role must be one of: ${ALL_ROLES.join(', ')}`),
];

export const updateUserStatusValidator = [
  param('id').isMongoId().withMessage('Valid user ID is required'),
  body('isActive').isBoolean().withMessage('isActive must be a boolean'),
];
