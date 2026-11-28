import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', authRateLimiter, registerValidator, validateRequest, register);
router.post('/login', authRateLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);
router.post('/forgot-password', authRateLimiter, forgotPasswordValidator, validateRequest, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPasswordValidator, validateRequest, resetPassword);

router.get('/me', authenticate, getMe);
router.patch('/change-password', authenticate, changePasswordValidator, validateRequest, changePassword);

export default router;
