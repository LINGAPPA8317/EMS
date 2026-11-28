import Attendance, { WORK_CONFIG } from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import { AppError } from '../middleware/errorHandler.js';

const EMPLOYEE_POPULATE = 'employeeId';
const USER_POPULATE = 'name email';

/**
 * Returns today's date string in YYYY-MM-DD format (server local time).
 * Using a consistent function ensures the same date logic everywhere.
 */
export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Determines the attendance status based on check-in time.
 * - If check-in hour is after WORK_START_HOUR + LATE_THRESHOLD_MINUTES → "late"
 * - Otherwise → "present"
 */
const determineCheckInStatus = (checkInDate) => {
  const checkInMinutes = checkInDate.getHours() * 60 + checkInDate.getMinutes();
  const lateMinutes = WORK_CONFIG.WORK_START_HOUR * 60 + WORK_CONFIG.LATE_THRESHOLD_MINUTES;

  return checkInMinutes > lateMinutes ? 'late' : 'present';
};

/**
 * Calculates working hours between check-in and check-out.
 * Returns hours rounded to 2 decimal places.
 */
const calculateWorkingHours = (checkIn, checkOut) => {
  const diffMs = checkOut.getTime() - checkIn.getTime();
  const hours = diffMs / (1000 * 60 * 60);
  return Math.round(hours * 100) / 100;
};

/**
 * Determines final status after check-out based on working hours.
 * - Less than half standard → "half_day"
 * - Otherwise → keeps the check-in status (present or late)
 */
const determineFinalStatus = (currentStatus, workingHours) => {
  if (workingHours < WORK_CONFIG.STANDARD_HOURS / 2) {
    return 'half_day';
  }
  return currentStatus;
};

// ─── Employee Self-Service ───────────────────────────────────────

/**
 * Employee marks daily check-in. Prevents duplicate check-ins for the same day.
 */
export const checkIn = async ({ userId, notes = '' }) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    throw new AppError('No employee profile found. Contact your administrator.', 404);
  }

  const today = getTodayDateString();
  const existing = await Attendance.findOne({ employee: employee._id, date: today });

  if (existing) {
    throw new AppError('You have already checked in today.', 409);
  }

  const now = new Date();
  const status = determineCheckInStatus(now);

  const attendance = await Attendance.create({
    employee: employee._id,
    user: userId,
    date: today,
    checkIn: now,
    status,
    notes: (notes || '').trim(),
  });

  await attendance.populate('employee', EMPLOYEE_POPULATE);
  await attendance.populate('user', USER_POPULATE);

  return attendance.toSafeObject();
};

/**
 * Employee marks daily check-out. Calculates working hours and updates status.
 * Prevents check-out without check-in and duplicate check-outs.
 */
export const checkOut = async ({ userId, notes = '' }) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    throw new AppError('No employee profile found. Contact your administrator.', 404);
  }

  const today = getTodayDateString();
  const attendance = await Attendance.findOne({ employee: employee._id, date: today });

  if (!attendance) {
    throw new AppError('You have not checked in today. Please check in first.', 400);
  }

  if (attendance.checkOut) {
    throw new AppError('You have already checked out today.', 409);
  }

  const now = new Date();
  const workingHours = calculateWorkingHours(attendance.checkIn, now);
  const finalStatus = determineFinalStatus(attendance.status, workingHours);

  attendance.checkOut = now;
  attendance.workingHours = workingHours;
  attendance.status = finalStatus;
  if (notes.trim()) {
    attendance.notes = attendance.notes
      ? `${attendance.notes} | Checkout: ${notes.trim()}`
      : notes.trim();
  }

  await attendance.save();
  await attendance.populate('employee', EMPLOYEE_POPULATE);
  await attendance.populate('user', USER_POPULATE);

  return attendance.toSafeObject();
};

/**
 * Retrieves the authenticated employee's attendance status for today.
 */
export const getMyTodayAttendance = async (userId) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    return null;
  }

  const today = getTodayDateString();
  const attendance = await Attendance.findOne({ employee: employee._id, date: today })
    .populate('employee', EMPLOYEE_POPULATE)
    .populate('user', USER_POPULATE);

  return attendance ? attendance.toSafeObject() : null;
};

/**
 * Retrieves the authenticated employee's attendance history with pagination.
 */
export const getMyAttendanceHistory = async ({ userId, page = 1, limit = 10, startDate, endDate }) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) {
    return { records: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } };
  }

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = { employee: employee._id };

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('employee', EMPLOYEE_POPULATE)
      .populate('user', USER_POPULATE),
    Attendance.countDocuments(filter),
  ]);

  return {
    records: records.map((r) => r.toSafeObject()),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

// ─── Admin / HR Attendance Overview ──────────────────────────────

/**
 * Lists all attendance records with optional filters.
 * Used by Admin/HR to view organisation-wide attendance.
 */
export const listAllAttendance = async ({
  page = 1,
  limit = 10,
  employeeId,
  startDate,
  endDate,
  status,
}) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = {};

  if (employeeId) {
    filter.employee = employeeId;
  }

  if (status) {
    filter.status = status;
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('employee', EMPLOYEE_POPULATE)
      .populate('user', USER_POPULATE),
    Attendance.countDocuments(filter),
  ]);

  return {
    records: records.map((r) => r.toSafeObject()),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

/**
 * Generates a monthly attendance summary for a specific employee.
 * Returns day-wise breakdown + totals by status.
 */
export const getMonthlyAttendanceSummary = async ({ employeeId, year, month }) => {
  const parsedYear = Number(year);
  const parsedMonth = Number(month);

  if (!parsedYear || !parsedMonth || parsedMonth < 1 || parsedMonth > 12) {
    throw new AppError('Valid year and month (1-12) are required.', 400);
  }

  const startDate = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-01`;
  const lastDay = new Date(parsedYear, parsedMonth, 0).getDate();
  const endDate = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const records = await Attendance.find({
    employee: employeeId,
    date: { $gte: startDate, $lte: endDate },
  })
    .sort({ date: 1 })
    .populate('employee', EMPLOYEE_POPULATE)
    .populate('user', USER_POPULATE);

  const summary = {
    totalPresent: 0,
    totalAbsent: 0,
    totalLate: 0,
    totalHalfDay: 0,
    totalWorkingHours: 0,
    daysRecorded: records.length,
    totalWorkingDays: lastDay,
  };

  const dailyRecords = records.map((r) => {
    const safe = r.toSafeObject();
    if (safe.status === 'present') summary.totalPresent++;
    else if (safe.status === 'absent') summary.totalAbsent++;
    else if (safe.status === 'late') summary.totalLate++;
    else if (safe.status === 'half_day') summary.totalHalfDay++;
    summary.totalWorkingHours += safe.workingHours || 0;
    return safe;
  });

  summary.totalWorkingHours = Math.round(summary.totalWorkingHours * 100) / 100;

  return { summary, records: dailyRecords };
};

/**
 * Returns today's attendance overview for all employees (Admin/HR dashboard).
 */
export const getTodayOverview = async () => {
  const today = getTodayDateString();

  const [totalEmployees, todayRecords] = await Promise.all([
    Employee.countDocuments({ employmentStatus: 'active' }),
    Attendance.find({ date: today })
      .populate('employee', EMPLOYEE_POPULATE)
      .populate('user', USER_POPULATE),
  ]);

  const statusCounts = { present: 0, absent: 0, late: 0, half_day: 0 };
  const checkedInRecords = todayRecords.map((r) => {
    const safe = r.toSafeObject();
    if (statusCounts[safe.status] !== undefined) {
      statusCounts[safe.status]++;
    }
    return safe;
  });

  const checkedInCount = todayRecords.length;
  const notCheckedIn = Math.max(0, totalEmployees - checkedInCount);

  return {
    date: today,
    totalActiveEmployees: totalEmployees,
    checkedIn: checkedInCount,
    notCheckedIn,
    statusCounts,
    records: checkedInRecords,
  };
};
