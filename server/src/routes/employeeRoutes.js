import { Router } from 'express';
import {
  addEmployee,
  editEmployee,
  getEmployee,
  getEmployees,
  getMyEmployeeProfile,
  removeEmployee,
} from '../controllers/employeeController.js';
import { ROLES } from '../config/roles.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createEmployeeValidator,
  employeeIdParamValidator,
  updateEmployeeValidator,
} from '../validators/employeeValidator.js';

const router = Router();

// Authenticated users can retrieve their own permitted profile (must be declared before /:id)
router.get('/me', authenticate, getMyEmployeeProfile);

// All employee management CRUD endpoints are restricted to Admin
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/', getEmployees);
router.post('/', createEmployeeValidator, validateRequest, addEmployee);
router.get('/:id', employeeIdParamValidator, validateRequest, getEmployee);
router.put('/:id', updateEmployeeValidator, validateRequest, editEmployee);
router.delete('/:id', employeeIdParamValidator, validateRequest, removeEmployee);

export default router;
