import { Router } from 'express';
import {
  employeeReport,
  departmentReport,
  attendanceReport,
  leaveReport,
} from '../controllers/reportController.js';
import { ROLES } from '../config/roles.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// All reports require Admin or HR role
router.use(authenticate, authorize(ROLES.ADMIN, ROLES.HR));

router.get('/employees', employeeReport);
router.get('/departments', departmentReport);
router.get('/attendance', attendanceReport);
router.get('/leaves', leaveReport);

export default router;
