import { Router } from 'express';
import {
  markCheckIn,
  markCheckOut,
  getToday,
  getMyHistory,
  getAllAttendance,
  getMonthlySummary,
  getTodayAttendanceOverview,
} from '../controllers/attendanceController.js';
import { ROLES } from '../config/roles.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  checkInValidator,
  checkOutValidator,
  attendanceQueryValidator,
  attendanceIdParamValidator,
} from '../validators/attendanceValidator.js';

const router = Router();

// All attendance routes require authentication
router.use(authenticate);

// ─── Employee Self-Service Routes ────────────────────────────────
// Any authenticated employee can check in, check out, and view their own records
router.post('/check-in', checkInValidator, validateRequest, markCheckIn);
router.post('/check-out', checkOutValidator, validateRequest, markCheckOut);
router.get('/today', getToday);
router.get('/my-history', attendanceQueryValidator, validateRequest, getMyHistory);

// ─── Admin / HR Routes ──────────────────────────────────────────
// Only Admin and HR can view all attendance records and summaries
router.get(
  '/',
  authorize(ROLES.ADMIN, ROLES.HR),
  attendanceQueryValidator,
  validateRequest,
  getAllAttendance
);

router.get(
  '/overview/today',
  authorize(ROLES.ADMIN, ROLES.HR),
  getTodayAttendanceOverview
);

router.get(
  '/summary/:employeeId',
  authorize(ROLES.ADMIN, ROLES.HR),
  attendanceIdParamValidator,
  validateRequest,
  getMonthlySummary
);

export default router;
