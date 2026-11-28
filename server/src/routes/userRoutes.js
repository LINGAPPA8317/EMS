import { Router } from 'express';
import {
  changeUserRole,
  changeUserStatus,
  createUser,
  getUsers,
} from '../controllers/userController.js';
import { ROLES } from '../config/roles.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createUserValidator,
  updateUserRoleValidator,
  updateUserStatusValidator,
} from '../validators/userValidator.js';

const router = Router();

// All user management routes require Admin authentication
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/', getUsers);
router.post('/', createUserValidator, validateRequest, createUser);
router.patch('/:id/role', updateUserRoleValidator, validateRequest, changeUserRole);
router.patch('/:id/status', updateUserStatusValidator, validateRequest, changeUserStatus);

export default router;
