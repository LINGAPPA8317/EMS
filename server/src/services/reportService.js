import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import { LeaveRequest } from '../models/Leave.js';

/**
 * Generates employee report data: list of all employees with key fields.
 */
export const generateEmployeeReport = async ({ department, employmentStatus }) => {
  const filter = {};
  if (department) filter.department = department;
  if (employmentStatus) filter.employmentStatus = employmentStatus;

  const employees = await Employee.find(filter)
    .sort({ department: 1, employeeId: 1 })
    .populate('user', 'name email role isActive');

  return employees.map((emp) => {
    const user = emp.user && typeof emp.user === 'object' ? emp.user : null;
    return {
      employeeId: emp.employeeId,
      name: user?.name || 'N/A',
      email: user?.email || 'N/A',
      department: emp.department,
      designation: emp.designation,
      joiningDate: emp.joiningDate?.toISOString().split('T')[0] || '',
      employmentStatus: emp.employmentStatus,
      phone: emp.phone,
      city: emp.address?.city || '',
      state: emp.address?.state || '',
    };
  });
};

/**
 * Generates department-wise employee count report.
 */
export const generateDepartmentReport = async () => {
  const result = await Employee.aggregate([
    { $group: { _id: '$department', total: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  // Also get active/inactive breakdown per department
  const breakdown = await Employee.aggregate([
    {
      $group: {
        _id: { department: '$department', status: '$employmentStatus' },
        count: { $sum: 1 },
      },
    },
  ]);

  return result.map((dept) => {
    const statuses = breakdown
      .filter((b) => b._id.department === dept._id)
      .reduce((acc, b) => {
        acc[b._id.status] = b.count;
        return acc;
      }, {});

    return {
      department: dept._id,
      total: dept.total,
      active: statuses.active || 0,
      probation: statuses.probation || 0,
      onLeave: statuses.on_leave || 0,
      resigned: statuses.resigned || 0,
      terminated: statuses.terminated || 0,
    };
  });
};

/**
 * Generates monthly attendance report for a given year and month.
 */
export const generateAttendanceReport = async ({ year, month }) => {
  const parsedYear = Number(year);
  const parsedMonth = Number(month);

  const startDate = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-01`;
  const lastDay = new Date(parsedYear, parsedMonth, 0).getDate();
  const endDate = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const records = await Attendance.find({
    date: { $gte: startDate, $lte: endDate },
  })
    .sort({ date: 1 })
    .populate('employee', 'employeeId department')
    .populate('user', 'name email');

  return records.map((r) => {
    const emp = r.employee && typeof r.employee === 'object' ? r.employee : null;
    const user = r.user && typeof r.user === 'object' ? r.user : null;
    return {
      date: r.date,
      employeeId: emp?.employeeId || 'N/A',
      name: user?.name || 'N/A',
      email: user?.email || 'N/A',
      department: emp?.department || 'N/A',
      checkIn: r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '',
      checkOut: r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '',
      workingHours: r.workingHours,
      status: r.status,
    };
  });
};

/**
 * Generates leave report with optional filters.
 */
export const generateLeaveReport = async ({ status, leaveType, startDate, endDate }) => {
  const filter = {};
  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;
  if (startDate || endDate) {
    filter.startDate = {};
    if (startDate) filter.startDate.$gte = startDate;
    if (endDate) filter.startDate.$lte = endDate;
  }

  const requests = await LeaveRequest.find(filter)
    .sort({ createdAt: -1 })
    .populate('employee', 'employeeId department')
    .populate('user', 'name email')
    .populate('reviewedBy', 'name');

  return requests.map((r) => {
    const emp = r.employee && typeof r.employee === 'object' ? r.employee : null;
    const user = r.user && typeof r.user === 'object' ? r.user : null;
    const reviewer = r.reviewedBy && typeof r.reviewedBy === 'object' ? r.reviewedBy : null;
    return {
      employeeId: emp?.employeeId || 'N/A',
      name: user?.name || 'N/A',
      email: user?.email || 'N/A',
      department: emp?.department || 'N/A',
      leaveType: r.leaveType,
      startDate: r.startDate,
      endDate: r.endDate,
      totalDays: r.totalDays,
      reason: r.reason,
      status: r.status,
      reviewedBy: reviewer?.name || '',
      reviewedAt: r.reviewedAt ? new Date(r.reviewedAt).toLocaleDateString() : '',
    };
  });
};
