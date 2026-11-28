import {
  submitLeaveRequest,
  getMyLeaveBalance,
  getMyLeaveHistory,
  listAllLeaveRequests,
  reviewLeaveRequest,
} from '../services/leaveService.js';
import { sendSuccess } from '../utils/apiResponse.js';

// ─── Employee Self-Service Endpoints ─────────────────────────────

/**
 * @desc    Employee submits a leave request
 * @route   POST /api/leaves
 * @access  Private (Authenticated)
 */
export const applyLeave = async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const leaveRequest = await submitLeaveRequest({
      userId: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Leave request submitted successfully',
      data: { leaveRequest },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get employee's leave balance
 * @route   GET /api/leaves/my-balance
 * @access  Private (Authenticated)
 */
export const getBalance = async (req, res, next) => {
  try {
    const balance = await getMyLeaveBalance(req.user._id);

    return sendSuccess(res, {
      statusCode: 200,
      message: balance
        ? 'Leave balance retrieved successfully'
        : 'No employee profile found',
      data: { balance },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get employee's leave history
 * @route   GET /api/leaves/my-history
 * @access  Private (Authenticated)
 */
export const getHistory = async (req, res, next) => {
  try {
    const { page, limit, status, leaveType } = req.query;
    const result = await getMyLeaveHistory({
      userId: req.user._id,
      page,
      limit,
      status,
      leaveType,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Leave history retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

// ─── Admin / HR Endpoints ────────────────────────────────────────

/**
 * @desc    List all leave requests (filterable)
 * @route   GET /api/leaves
 * @access  Private (Admin, HR)
 */
export const getAllLeaves = async (req, res, next) => {
  try {
    const { page, limit, employeeId, status, leaveType } = req.query;
    const result = await listAllLeaveRequests({
      page,
      limit,
      employeeId,
      status,
      leaveType,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Leave requests retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Admin/HR approves or rejects a leave request
 * @route   PATCH /api/leaves/:id/review
 * @access  Private (Admin, HR)
 */
export const reviewLeave = async (req, res, next) => {
  try {
    const { action, reviewerComments } = req.body;
    const leaveRequest = await reviewLeaveRequest({
      leaveId: req.params.id,
      action,
      reviewerId: req.user._id,
      reviewerComments,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: `Leave request ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      data: { leaveRequest },
    });
  } catch (error) {
    return next(error);
  }
};
