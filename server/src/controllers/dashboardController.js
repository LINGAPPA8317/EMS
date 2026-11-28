import {
  getAdminDashboardStats,
  getHRDashboardStats,
  getEmployeeDashboardStats,
} from '../services/dashboardService.js';
import { ROLES } from '../config/roles.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    Get role-specific dashboard statistics
 * @route   GET /api/dashboard
 * @access  Private (All roles)
 */
export const getDashboard = async (req, res, next) => {
  try {
    let stats;

    switch (req.user.role) {
      case ROLES.ADMIN:
        stats = await getAdminDashboardStats();
        break;
      case ROLES.HR:
        stats = await getHRDashboardStats();
        break;
      case ROLES.EMPLOYEE:
      default:
        stats = await getEmployeeDashboardStats(req.user._id);
        break;
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Dashboard statistics retrieved successfully',
      data: { stats, role: req.user.role },
    });
  } catch (error) {
    return next(error);
  }
};
