import { body, param, query } from 'express-validator';
import { LEAVE_TYPES } from '../models/Leave.js';

/**
 * Validates an employee's leave request submission.
 */
export const createLeaveRequestValidator = [
  body('leaveType')
    .notEmpty()
    .withMessage('Leave type is required')
    .isIn(LEAVE_TYPES)
    .withMessage(`Leave type must be one of: ${LEAVE_TYPES.join(', ')}`),
  body('startDate')
    .notEmpty()
    .withMessage('Start date is required')
    .isISO8601()
    .withMessage('Start date must be a valid date (YYYY-MM-DD)'),
  body('endDate')
    .notEmpty()
    .withMessage('End date is required')
    .isISO8601()
    .withMessage('End date must be a valid date (YYYY-MM-DD)'),
  body('reason')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Reason must be between 5 and 500 characters'),
];

/**
 * Validates an Admin/HR leave review action (approve or reject).
 */
export const reviewLeaveValidator = [
  param('id').isMongoId().withMessage('Valid leave request ID is required'),
  body('action')
    .notEmpty()
    .withMessage('Action is required')
    .isIn(['approve', 'reject'])
    .withMessage('Action must be "approve" or "reject"'),
  body('reviewerComments')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reviewer comments cannot exceed 500 characters'),
];

/**
 * Validates leave ID parameter.
 */
export const leaveIdParamValidator = [
  param('id').isMongoId().withMessage('Valid leave request ID is required'),
];

/**
 * Validates query parameters for listing leave requests.
 */
export const leaveQueryValidator = [
  query('employeeId')
    .optional()
    .isMongoId()
    .withMessage('employeeId must be a valid MongoDB ID'),
  query('status')
    .optional()
    .isIn(['pending', 'approved', 'rejected'])
    .withMessage('status must be one of: pending, approved, rejected'),
  query('leaveType')
    .optional()
    .isIn(LEAVE_TYPES)
    .withMessage(`leaveType must be one of: ${LEAVE_TYPES.join(', ')}`),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
];
