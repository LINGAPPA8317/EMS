import mongoose from 'mongoose';

/**
 * Available leave types in the organization.
 */
export const LEAVE_TYPES = Object.freeze([
  'casual',
  'sick',
  'earned',
  'unpaid',
]);

/**
 * Leave request statuses for the approval workflow.
 */
export const LEAVE_STATUSES = Object.freeze([
  'pending',
  'approved',
  'rejected',
]);

/**
 * Default annual leave balances allocated to each employee.
 */
export const DEFAULT_LEAVE_BALANCE = Object.freeze({
  casual: 12,
  sick: 10,
  earned: 15,
  unpaid: 0, // Unpaid has no balance limit — handled differently
});

// ─── Leave Balance Schema ────────────────────────────────────────

const leaveBalanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      default: () => new Date().getFullYear(),
    },
    casual: {
      type: Number,
      default: DEFAULT_LEAVE_BALANCE.casual,
      min: [0, 'Casual leave balance cannot be negative'],
    },
    sick: {
      type: Number,
      default: DEFAULT_LEAVE_BALANCE.sick,
      min: [0, 'Sick leave balance cannot be negative'],
    },
    earned: {
      type: Number,
      default: DEFAULT_LEAVE_BALANCE.earned,
      min: [0, 'Earned leave balance cannot be negative'],
    },
    unpaid: {
      type: Number,
      default: 0, // Tracks count of unpaid leaves taken
    },
  },
  {
    timestamps: true,
  }
);

leaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

leaveBalanceSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    employeeId: this.employee,
    year: this.year,
    casual: this.casual,
    sick: this.sick,
    earned: this.earned,
    unpaid: this.unpaid,
    updatedAt: this.updatedAt,
  };
};

export const LeaveBalance = mongoose.model('LeaveBalance', leaveBalanceSchema);

// ─── Leave Request Schema ────────────────────────────────────────

const leaveRequestSchema = new mongoose.Schema(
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
    },
    leaveType: {
      type: String,
      enum: {
        values: LEAVE_TYPES,
        message: `Leave type must be one of: ${LEAVE_TYPES.join(', ')}`,
      },
      required: [true, 'Leave type is required'],
    },
    startDate: {
      type: String, // 'YYYY-MM-DD' — stored as string to avoid timezone issues
      required: [true, 'Start date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'],
    },
    endDate: {
      type: String,
      required: [true, 'End date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format'],
    },
    totalDays: {
      type: Number,
      required: [true, 'Total days is required'],
      min: [1, 'Leave must be at least 1 day'],
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
      minlength: [5, 'Reason must be at least 5 characters'],
      maxlength: [500, 'Reason cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: LEAVE_STATUSES,
        message: `Status must be one of: ${LEAVE_STATUSES.join(', ')}`,
      },
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewerComments: {
      type: String,
      trim: true,
      maxlength: [500, 'Reviewer comments cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

leaveRequestSchema.index({ employee: 1, status: 1 });
leaveRequestSchema.index({ employee: 1, startDate: 1, endDate: 1 });

leaveRequestSchema.methods.toSafeObject = function toSafeObject() {
  const populatedEmployee =
    this.employee && typeof this.employee === 'object' && 'employeeId' in this.employee
      ? this.employee
      : null;

  const populatedUser =
    this.user && typeof this.user === 'object' && 'name' in this.user ? this.user : null;

  const populatedReviewer =
    this.reviewedBy && typeof this.reviewedBy === 'object' && 'name' in this.reviewedBy
      ? this.reviewedBy
      : null;

  return {
    id: this._id,
    employeeId: populatedEmployee?.employeeId || null,
    employeeRecordId: populatedEmployee?._id || this.employee,
    userName: populatedUser?.name || null,
    userEmail: populatedUser?.email || null,
    userId: populatedUser?._id || this.user,
    leaveType: this.leaveType,
    startDate: this.startDate,
    endDate: this.endDate,
    totalDays: this.totalDays,
    reason: this.reason,
    status: this.status,
    reviewedBy: populatedReviewer
      ? { id: populatedReviewer._id, name: populatedReviewer.name }
      : this.reviewedBy,
    reviewedAt: this.reviewedAt,
    reviewerComments: this.reviewerComments,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);
