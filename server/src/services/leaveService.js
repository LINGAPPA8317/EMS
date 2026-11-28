import { LeaveRequest, LeaveBalance, DEFAULT_LEAVE_BALANCE } from '../models/Leave.js';
import Employee from '../models/Employee.js';
import { AppError } from '../middleware/errorHandler.js';

const EMPLOYEE_POPULATE = 'employeeId';
const USER_POPULATE = 'name email';

/**
 * Calculates the number of calendar days between two YYYY-MM-DD date strings (inclusive).
 */
const calculateLeaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1; // inclusive
};

/**
 * Returns or initializes the leave balance for an employee for the current year.
 */
export const getOrCreateLeaveBalance = async (employeeId, userId) => {
  const currentYear = new Date().getFullYear();

  let balance = await LeaveBalance.findOne({ employee: employeeId, year: currentYear });

  if (!balance) {
    balance = await LeaveBalance.create({
      employee: employeeId,
      user: userId,
      year: currentYear,
      casual: DEFAULT_LEAVE_BALANCE.casual,
      sick: DEFAULT_LEAVE_BALANCE.sick,
      earned: DEFAULT_LEAVE_BALANCE.earned,
      unpaid: 0,
    });
  }

  return balance;
};

// ─── Employee Self-Service ───────────────────────────────────────

/**
 * Employee submits a new leave request.
 * Validates: date order, no past start dates, overlap prevention, balance check.
 */
export const submitLeaveRequest = async ({
  userId,
  leaveType,
  startDate,
  endDate,
  reason,
}) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    throw new AppError('No employee profile found. Contact your administrator.', 404);
  }

  // Validate date order
  if (new Date(endDate) < new Date(startDate)) {
    throw new AppError('End date cannot be before start date.', 400);
  }

  const totalDays = calculateLeaveDays(startDate, endDate);

  // Prevent requesting leave for past dates
  const today = new Date().toISOString().split('T')[0];
  if (startDate < today) {
    throw new AppError('Cannot request leave for past dates.', 400);
  }

  // Check for overlapping pending or approved leave requests
  const overlapping = await LeaveRequest.findOne({
    employee: employee._id,
    status: { $in: ['pending', 'approved'] },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  });

  if (overlapping) {
    throw new AppError(
      `You already have a ${overlapping.status} leave request overlapping these dates (${overlapping.startDate} to ${overlapping.endDate}).`,
      409
    );
  }

  // Check leave balance (unpaid leaves don't require balance)
  if (leaveType !== 'unpaid') {
    const balance = await getOrCreateLeaveBalance(employee._id, userId);
    if (balance[leaveType] < totalDays) {
      throw new AppError(
        `Insufficient ${leaveType} leave balance. You have ${balance[leaveType]} day(s) remaining but requested ${totalDays}.`,
        400
      );
    }
  }

  const leaveRequest = await LeaveRequest.create({
    employee: employee._id,
    user: userId,
    leaveType,
    startDate,
    endDate,
    totalDays,
    reason: reason.trim(),
  });

  await leaveRequest.populate('employee', EMPLOYEE_POPULATE);
  await leaveRequest.populate('user', USER_POPULATE);

  return leaveRequest.toSafeObject();
};

/**
 * Returns the authenticated employee's leave balance for the current year.
 */
export const getMyLeaveBalance = async (userId) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    return null;
  }

  const balance = await getOrCreateLeaveBalance(employee._id, userId);
  return balance.toSafeObject();
};

/**
 * Returns the authenticated employee's leave history with pagination.
 */
export const getMyLeaveHistory = async ({ userId, page = 1, limit = 10, status, leaveType }) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    return { requests: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } };
  }

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = { employee: employee._id };
  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('employee', EMPLOYEE_POPULATE)
      .populate('user', USER_POPULATE)
      .populate('reviewedBy', 'name'),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    requests: requests.map((r) => r.toSafeObject()),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

// ─── Admin / HR Leave Management ─────────────────────────────────

/**
 * Lists all leave requests (Admin/HR) with optional filters.
 */
export const listAllLeaveRequests = async ({
  page = 1,
  limit = 10,
  employeeId,
  status,
  leaveType,
}) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = {};
  if (employeeId) filter.employee = employeeId;
  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('employee', EMPLOYEE_POPULATE)
      .populate('user', USER_POPULATE)
      .populate('reviewedBy', 'name'),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    requests: requests.map((r) => r.toSafeObject()),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

/**
 * Admin/HR approves or rejects a pending leave request.
 * On approval: deducts from leave balance (except unpaid).
 * On rejection: no balance change.
 */
export const reviewLeaveRequest = async ({ leaveId, action, reviewerId, reviewerComments = '' }) => {
  const leaveRequest = await LeaveRequest.findById(leaveId)
    .populate('employee', EMPLOYEE_POPULATE)
    .populate('user', USER_POPULATE);

  if (!leaveRequest) {
    throw new AppError('Leave request not found.', 404);
  }

  if (leaveRequest.status !== 'pending') {
    throw new AppError(
      `This leave request has already been ${leaveRequest.status}. Only pending requests can be reviewed.`,
      400
    );
  }

  const newStatus = action === 'approve' ? 'approved' : 'rejected';

  // On approval, update leave balance
  if (newStatus === 'approved' && leaveRequest.leaveType !== 'unpaid') {
    const balance = await getOrCreateLeaveBalance(
      leaveRequest.employee._id || leaveRequest.employee,
      leaveRequest.user._id || leaveRequest.user
    );

    if (balance[leaveRequest.leaveType] < leaveRequest.totalDays) {
      throw new AppError(
        `Cannot approve: Employee has insufficient ${leaveRequest.leaveType} leave balance (${balance[leaveRequest.leaveType]} remaining, ${leaveRequest.totalDays} requested).`,
        400
      );
    }

    balance[leaveRequest.leaveType] -= leaveRequest.totalDays;
    await balance.save();
  }

  // Track unpaid leave days taken
  if (newStatus === 'approved' && leaveRequest.leaveType === 'unpaid') {
    const balance = await getOrCreateLeaveBalance(
      leaveRequest.employee._id || leaveRequest.employee,
      leaveRequest.user._id || leaveRequest.user
    );
    balance.unpaid += leaveRequest.totalDays;
    await balance.save();
  }

  leaveRequest.status = newStatus;
  leaveRequest.reviewedBy = reviewerId;
  leaveRequest.reviewedAt = new Date();
  leaveRequest.reviewerComments = (reviewerComments || '').trim();

  await leaveRequest.save();
  await leaveRequest.populate('reviewedBy', 'name');

  return leaveRequest.toSafeObject();
};

/**
 * Returns the count of pending leave requests (for dashboard).
 */
export const getPendingLeaveCount = async () => {
  return LeaveRequest.countDocuments({ status: 'pending' });
};
