import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  getEmployeeByUserId,
  listEmployees,
  updateEmployee,
} from '../services/employeeService.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    List employees with search, filters, and pagination
 * @route   GET /api/employees
 * @access  Private (Admin)
 */
export const getEmployees = async (req, res, next) => {
  try {
    const { page, limit, search, department, employmentStatus } = req.query;
    const result = await listEmployees({
      page,
      limit,
      search,
      department,
      employmentStatus,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Employees retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve logged-in employee's own permitted profile
 * @route   GET /api/employees/me
 * @access  Private (Authenticated User)
 */
export const getMyEmployeeProfile = async (req, res, next) => {
  try {
    const employee = await getEmployeeByUserId(req.user._id);

    return sendSuccess(res, {
      statusCode: 200,
      message: employee
        ? 'Employee profile retrieved successfully'
        : 'User account has no employee profile assigned yet',
      data: {
        user: req.user.toSafeObject(),
        employee,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve a single employee by ID
 * @route   GET /api/employees/:id
 * @access  Private (Admin)
 */
export const getEmployee = async (req, res, next) => {
  try {
    const employee = await getEmployeeById(req.params.id);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Employee retrieved successfully',
      data: { employee },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new employee
 * @route   POST /api/employees
 * @access  Private (Admin)
 */
export const addEmployee = async (req, res, next) => {
  try {
    const employee = await createEmployee({
      ...req.body,
      actingAdminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Employee created successfully',
      data: { employee },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update employee details
 * @route   PUT /api/employees/:id
 * @access  Private (Admin)
 */
export const editEmployee = async (req, res, next) => {
  try {
    const employee = await updateEmployee({
      id: req.params.id,
      ...req.body,
      actingAdminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Employee updated successfully',
      data: { employee },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete an employee
 * @route   DELETE /api/employees/:id
 * @access  Private (Admin)
 */
export const removeEmployee = async (req, res, next) => {
  try {
    const deleted = await deleteEmployee({
      id: req.params.id,
      actingAdminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Employee deleted successfully',
      data: { deleted },
    });
  } catch (error) {
    return next(error);
  }
};
