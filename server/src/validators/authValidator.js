import { body } from 'express-validator';

const strongPasswordRule = (fieldName = 'password') =>
  body(fieldName)
    .isString()
    .isLength({ min: 8 })
    .withMessage(`${fieldName} must be at least 8 characters long`)
    .matches(/[A-Z]/)
    .withMessage(`${fieldName} must contain at least one uppercase letter`)
    .matches(/[a-z]/)
    .withMessage(`${fieldName} must contain at least one lowercase letter`)
    .matches(/[0-9]/)
    .withMessage(`${fieldName} must contain at least one number`);

export const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .toLowerCase(),
  strongPasswordRule('password'),
  body('role')
    .not()
    .exists()
    .withMessage('Role cannot be selected during public signup.'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
];

export const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  strongPasswordRule('newPassword'),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  strongPasswordRule('newPassword'),
];
