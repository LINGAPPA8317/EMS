import mongoose from 'mongoose';

/**
 * Valid attendance status values.
 * - present  : Full-day attendance.
 * - absent   : No check-in recorded for the day.
 * - late     : Checked in after the defined late threshold.
 * - half_day : Worked fewer than half the standard working hours.
 */
export const ATTENDANCE_STATUSES = Object.freeze([
  'present',
  'absent',
  'late',
  'half_day',
]);

/**
 * Standard working day configuration (editable per organisation).
 * WORK_START_HOUR: The hour (24h) at which the work day starts.
 * LATE_THRESHOLD_MINUTES: Minutes after WORK_START_HOUR that counts as "late".
 * STANDARD_HOURS: The expected full-day working hours.
 */
export const WORK_CONFIG = Object.freeze({
  WORK_START_HOUR: 9,        // 09:00 AM
  LATE_THRESHOLD_MINUTES: 30, // After 09:30 AM → late
  STANDARD_HOURS: 8,          // 8-hour full work day
});

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    date: {
      type: String, // 'YYYY-MM-DD' — stored as string to avoid timezone shifting
      required: [true, 'Attendance date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    checkIn: {
      type: Date,
      default: null,
    },
    checkOut: {
      type: Date,
      default: null,
    },
    workingHours: {
      type: Number,
      default: 0,
      min: [0, 'Working hours cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ATTENDANCE_STATUSES,
        message: `Status must be one of: ${ATTENDANCE_STATUSES.join(', ')}`,
      },
      default: 'present',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate attendance entries: one record per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

// Useful compound index for monthly reports
attendanceSchema.index({ employee: 1, date: -1 });

/**
 * Returns a safe, public-facing representation of the attendance record.
 * Populates employee and user data when available.
 */
attendanceSchema.methods.toSafeObject = function toSafeObject() {
  const populatedEmployee =
    this.employee && typeof this.employee === 'object' && 'employeeId' in this.employee
      ? this.employee
      : null;

  const populatedUser =
    this.user && typeof this.user === 'object' && 'name' in this.user ? this.user : null;

  return {
    id: this._id,
    employeeId: populatedEmployee?.employeeId || null,
    employeeRecordId: populatedEmployee?._id || this.employee,
    userName: populatedUser?.name || null,
    userEmail: populatedUser?.email || null,
    userId: populatedUser?._id || this.user,
    date: this.date,
    checkIn: this.checkIn,
    checkOut: this.checkOut,
    workingHours: this.workingHours,
    status: this.status,
    notes: this.notes,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
