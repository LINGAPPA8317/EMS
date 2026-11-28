import {
  checkIn,
  checkOut,
  getMyTodayAttendance,
  getMyAttendanceHistory,
  listAllAttendance,
  getMonthlyAttendanceSummary,
  getTodayOverview,
} from '../services/attendanceService.js';
import { sendSuccess } from '../utils/apiResponse.js';

// ─── Employee Self-Service Endpoints ─────────────────────────────

/**
 * @desc    Employee marks daily check-in
 * @route   POST /api/attendance/check-in
 * @access  Private (Authenticated)
 */
export const markCheckIn = async (req, res, next) => {
  try {
    const attendance = await checkIn({
      userId: req.user._id,
      notes: req.body.notes,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Check-in recorded successfully',
      data: { attendance },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Employee marks daily check-out
 * @route   POST /api/attendance/check-out
 * @access  Private (Authenticated)
 */
export const markCheckOut = async (req, res, next) => {
  try {
    const attendance = await checkOut({
      userId: req.user._id,
      notes: req.body.notes,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Check-out recorded successfully',
      data: { attendance },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get employee's today attendance status
 * @route   GET /api/attendance/today
 * @access  Private (Authenticated)
 */
export const getToday = async (req, res, next) => {
  try {
    const attendance = await getMyTodayAttendance(req.user._id);

    return sendSuccess(res, {
      statusCode: 200,
      message: attendance
        ? 'Today\'s attendance retrieved'
        : 'No attendance record for today yet',
      data: { attendance },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get employee's attendance history
 * @route   GET /api/attendance/my-history
 * @access  Private (Authenticated)
 */
export const getMyHistory = async (req, res, next) => {
  try {
    const { page, limit, startDate, endDate } = req.query;
    const result = await getMyAttendanceHistory({
      userId: req.user._id,
      page,
      limit,
      startDate,
      endDate,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Attendance history retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

// ─── Admin / HR Endpoints ────────────────────────────────────────

/**
 * @desc    List all attendance records (filterable)
 * @route   GET /api/attendance
 * @access  Private (Admin, HR)
 */
export const getAllAttendance = async (req, res, next) => {
  try {
    const { page, limit, employeeId, startDate, endDate, status } = req.query;
    const result = await listAllAttendance({
      page,
      limit,
      employeeId,
      startDate,
      endDate,
      status,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Attendance records retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get monthly attendance summary for an employee
 * @route   GET /api/attendance/summary/:employeeId
 * @access  Private (Admin, HR)
 */
export const getMonthlySummary = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const { year, month } = req.query;
    const result = await getMonthlyAttendanceSummary({
      employeeId,
      year,
      month,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Monthly attendance summary retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get today's attendance overview (dashboard)
 * @route   GET /api/attendance/overview/today
 * @access  Private (Admin, HR)
 */
export const getTodayAttendanceOverview = async (req, res, next) => {
  try {
    const overview = await getTodayOverview();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Today\'s attendance overview retrieved successfully',
      data: { overview },
    });
  } catch (error) {
    return next(error);
  }
};
