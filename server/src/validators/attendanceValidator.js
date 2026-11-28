import { body, param, query } from 'express-validator';

/**
 * Validates the optional notes field used for check-in.
 */
export const checkInValidator = [
  body('notes')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters'),
];

/**
 * Validates optional notes field for check-out.
 */
export const checkOutValidator = [
  body('notes')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters'),
];

/**
 * Validates query parameters used for listing/filtering attendance records.
 */
export const attendanceQueryValidator = [
  query('employeeId')
    .optional()
    .isMongoId()
    .withMessage('employeeId must be a valid MongoDB ID'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('startDate must be a valid date (YYYY-MM-DD)'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('endDate must be a valid date (YYYY-MM-DD)'),
  query('status')
    .optional()
    .isIn(['present', 'absent', 'late', 'half_day'])
    .withMessage('status must be one of: present, absent, late, half_day'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
];

/**
 * Validates an attendance record ID parameter.
 */
export const attendanceIdParamValidator = [
  param('id').isMongoId().withMessage('Valid attendance record ID is required'),
];
