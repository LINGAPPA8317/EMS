import { Router } from 'express';
import {
  applyLeave,
  getBalance,
  getHistory,
  getAllLeaves,
  reviewLeave,
} from '../controllers/leaveController.js';
import { ROLES } from '../config/roles.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createLeaveRequestValidator,
  reviewLeaveValidator,
  leaveQueryValidator,
} from '../validators/leaveValidator.js';

const router = Router();

// All leave routes require authentication
router.use(authenticate);

// ─── Employee Self-Service Routes ────────────────────────────────
router.post('/', createLeaveRequestValidator, validateRequest, applyLeave);
router.get('/my-balance', getBalance);
router.get('/my-history', leaveQueryValidator, validateRequest, getHistory);

// ─── Admin / HR Routes ──────────────────────────────────────────
router.get(
  '/',
  authorize(ROLES.ADMIN, ROLES.HR),
  leaveQueryValidator,
  validateRequest,
  getAllLeaves
);

router.patch(
  '/:id/review',
  authorize(ROLES.ADMIN, ROLES.HR),
  reviewLeaveValidator,
  validateRequest,
  reviewLeave
);

export default router;
