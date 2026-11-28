import {
  changeUserPassword,
  loginUser,
  registerEmployee,
  requestPasswordReset,
  resetPasswordWithToken,
} from '../services/authService.js';
import { getAuthCookieOptions } from '../utils/jwt.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    Register a new Employee account (public signup, role locked to employee)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const { token, user } = await registerEmployee({ name, email, password });

    res.cookie('accessToken', token, getAuthCookieOptions());

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account created successfully',
      data: { user, token },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Authenticate user and issue JWT cookie + token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { token, user } = await loginUser({ email, password });

    res.cookie('accessToken', token, getAuthCookieOptions());

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful',
      data: { user, token },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Clear authentication cookie
 * @route   POST /api/auth/logout
 * @access  Public / Authenticated
 */
export const logout = (req, res) => {
  res.clearCookie('accessToken', {
    ...getAuthCookieOptions(),
    maxAge: 0,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
  });
};

/**
 * @desc    Return currently authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved',
    data: { user: req.user.toSafeObject() },
  });
};

/**
 * @desc    Request password reset token
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    await requestPasswordReset(req.body.email);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'If an active account with that email exists, a password reset link has been generated.',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Reset password using reset token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    await resetPasswordWithToken({ token, newPassword });

    res.clearCookie('accessToken', {
      ...getAuthCookieOptions(),
      maxAge: 0,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Password has been reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Change password for authenticated user
 * @route   PATCH /api/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { token, user } = await changeUserPassword({
      userId: req.user._id,
      currentPassword,
      newPassword,
    });

    res.cookie('accessToken', token, getAuthCookieOptions());

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Password changed successfully',
      data: { user, token },
    });
  } catch (error) {
    return next(error);
  }
};
