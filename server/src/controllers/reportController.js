import {
  generateEmployeeReport,
  generateDepartmentReport,
  generateAttendanceReport,
  generateLeaveReport,
} from '../services/reportService.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Converts an array of objects to CSV string.
 */
const toCSV = (data) => {
  if (!data.length) return '';
  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => {
      const val = String(row[h] ?? '').replace(/"/g, '""');
      return `"${val}"`;
    }).join(',')
  );
  return [headers.join(','), ...rows].join('\n');
};

/**
 * Sends data as JSON or CSV based on `format` query parameter.
 */
const sendReport = (res, { data, fileName, message }) => {
  return sendSuccess(res, {
    statusCode: 200,
    message,
    data: { report: data, totalRecords: data.length },
  });
};

/**
 * @desc    Employee report
 * @route   GET /api/reports/employees
 * @access  Private (Admin, HR)
 */
export const employeeReport = async (req, res, next) => {
  try {
    const { department, employmentStatus, format } = req.query;
    const data = await generateEmployeeReport({ department, employmentStatus });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="employee_report.csv"');
      return res.send(toCSV(data));
    }

    return sendReport(res, { data, message: 'Employee report generated successfully' });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Department-wise report
 * @route   GET /api/reports/departments
 * @access  Private (Admin, HR)
 */
export const departmentReport = async (req, res, next) => {
  try {
    const { format } = req.query;
    const data = await generateDepartmentReport();

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="department_report.csv"');
      return res.send(toCSV(data));
    }

    return sendReport(res, { data, message: 'Department report generated successfully' });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Monthly attendance report
 * @route   GET /api/reports/attendance
 * @access  Private (Admin, HR)
 */
export const attendanceReport = async (req, res, next) => {
  try {
    const { year, month, format } = req.query;
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: 'year and month query parameters are required',
      });
    }

    const data = await generateAttendanceReport({ year, month });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="attendance_report.csv"');
      return res.send(toCSV(data));
    }

    return sendReport(res, { data, message: 'Attendance report generated successfully' });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Leave report
 * @route   GET /api/reports/leaves
 * @access  Private (Admin, HR)
 */
export const leaveReport = async (req, res, next) => {
  try {
    const { status, leaveType, startDate, endDate, format } = req.query;
    const data = await generateLeaveReport({ status, leaveType, startDate, endDate });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="leave_report.csv"');
      return res.send(toCSV(data));
    }

    return sendReport(res, { data, message: 'Leave report generated successfully' });
  } catch (error) {
    return next(error);
  }
};
