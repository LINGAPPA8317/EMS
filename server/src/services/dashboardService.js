import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import { LeaveRequest } from '../models/Leave.js';
import { getTodayDateString } from './attendanceService.js';

/**
 * Admin Dashboard: comprehensive system-wide statistics.
 */
export const getAdminDashboardStats = async () => {
  const today = getTodayDateString();

  const [
    totalEmployees,
    activeEmployees,
    inactiveEmployees,
    totalUsers,
    todayAttendance,
    pendingLeaves,
    departmentDistribution,
    statusDistribution,
    recentLeaves,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ employmentStatus: 'active' }),
    Employee.countDocuments({ employmentStatus: { $in: ['resigned', 'terminated'] } }),
    User.countDocuments(),
    Attendance.countDocuments({ date: today }),
    LeaveRequest.countDocuments({ status: 'pending' }),
    Employee.aggregate([
      { $match: { employmentStatus: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Employee.aggregate([
      { $group: { _id: '$employmentStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    LeaveRequest.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email')
      .populate('employee', 'employeeId'),
  ]);

  // Today's attendance breakdown
  const todayRecords = await Attendance.find({ date: today });
  const attendanceBreakdown = { present: 0, late: 0, half_day: 0, absent: 0 };
  todayRecords.forEach((r) => {
    if (attendanceBreakdown[r.status] !== undefined) {
      attendanceBreakdown[r.status]++;
    }
  });
  attendanceBreakdown.absent = Math.max(0, activeEmployees - todayAttendance);

  // Attendance trend: last 7 days
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    last7Days.push(dateStr);
  }

  const weeklyAttendance = await Attendance.aggregate([
    { $match: { date: { $in: last7Days } } },
    { $group: { _id: '$date', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  const attendanceTrend = last7Days.map((date) => {
    const found = weeklyAttendance.find((w) => w._id === date);
    return { date, count: found ? found.count : 0 };
  });

  return {
    totalEmployees,
    activeEmployees,
    inactiveEmployees,
    totalUsers,
    departments: departmentDistribution.length,
    todayAttendance,
    notCheckedIn: Math.max(0, activeEmployees - todayAttendance),
    pendingLeaves,
    departmentDistribution: departmentDistribution.map((d) => ({
      department: d._id,
      count: d.count,
    })),
    statusDistribution: statusDistribution.map((s) => ({
      status: s._id,
      count: s.count,
    })),
    attendanceBreakdown,
    attendanceTrend,
    recentLeaves: recentLeaves.map((l) => l.toSafeObject()),
  };
};

/**
 * HR Dashboard: team-focused statistics.
 */
export const getHRDashboardStats = async () => {
  const today = getTodayDateString();

  const [
    totalEmployees,
    activeEmployees,
    todayAttendance,
    pendingLeaves,
    departmentDistribution,
    recentLeaves,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ employmentStatus: 'active' }),
    Attendance.countDocuments({ date: today }),
    LeaveRequest.countDocuments({ status: 'pending' }),
    Employee.aggregate([
      { $match: { employmentStatus: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    LeaveRequest.find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email')
      .populate('employee', 'employeeId'),
  ]);

  return {
    totalEmployees,
    activeEmployees,
    todayAttendance,
    notCheckedIn: Math.max(0, activeEmployees - todayAttendance),
    pendingLeaves,
    departmentDistribution: departmentDistribution.map((d) => ({
      department: d._id,
      count: d.count,
    })),
    recentLeaves: recentLeaves.map((l) => l.toSafeObject()),
  };
};

/**
 * Employee Dashboard: personal summary.
 */
export const getEmployeeDashboardStats = async (userId) => {
  const employee = await Employee.findOne({ user: userId }).populate('user', 'name email role isActive');

  if (!employee) {
    return {
      hasProfile: false,
      profile: null,
      todayAttendance: null,
      leaveBalance: null,
      recentAttendance: [],
      recentLeaves: [],
    };
  }

  const today = getTodayDateString();

  const [todayAttendance, recentAttendance, recentLeaves] = await Promise.all([
    Attendance.findOne({ employee: employee._id, date: today })
      .populate('employee', 'employeeId')
      .populate('user', 'name email'),
    Attendance.find({ employee: employee._id })
      .sort({ date: -1 })
      .limit(5)
      .populate('employee', 'employeeId')
      .populate('user', 'name email'),
    LeaveRequest.find({ employee: employee._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('employee', 'employeeId')
      .populate('user', 'name email')
      .populate('reviewedBy', 'name'),
  ]);

  // Get leave balance
  const { getOrCreateLeaveBalance } = await import('./leaveService.js');
  const leaveBalance = await getOrCreateLeaveBalance(employee._id, userId);

  return {
    hasProfile: true,
    profile: employee.toSafeObject(),
    todayAttendance: todayAttendance ? todayAttendance.toSafeObject() : null,
    leaveBalance: leaveBalance.toSafeObject(),
    recentAttendance: recentAttendance.map((r) => r.toSafeObject()),
    recentLeaves: recentLeaves.map((l) => l.toSafeObject()),
  };
};
