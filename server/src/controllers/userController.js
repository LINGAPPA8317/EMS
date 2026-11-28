import {
  createUserAccount,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from '../services/userService.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    List users with pagination and filters
 * @route   GET /api/users
 * @access  Private (Admin)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { page, limit, search, role, status } = req.query;
    const result = await listUsers({ page, limit, search, role, status });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Users retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new user account (Admin only)
 * @route   POST /api/users
 * @access  Private (Admin)
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await createUserAccount({
      name,
      email,
      password,
      role,
      adminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'User account created successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update a user's role
 * @route   PATCH /api/users/:id/role
 * @access  Private (Admin)
 */
export const changeUserRole = async (req, res, next) => {
  try {
    const user = await updateUserRole({
      targetUserId: req.params.id,
      newRole: req.body.role,
      actingAdminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'User role updated successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Activate or deactivate a user account
 * @route   PATCH /api/users/:id/status
 * @access  Private (Admin)
 */
export const changeUserStatus = async (req, res, next) => {
  try {
    const user = await updateUserStatus({
      targetUserId: req.params.id,
      isActive: req.body.isActive,
      actingAdminId: req.user._id,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};
