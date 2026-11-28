import mongoose from 'mongoose';

export const EMPLOYMENT_STATUSES = Object.freeze([
  'active',
  'probation',
  'on_leave',
  'resigned',
  'terminated',
]);

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, maxlength: 120, default: '' },
    city: { type: String, trim: true, maxlength: 60, default: '' },
    state: { type: String, trim: true, maxlength: 60, default: '' },
    postalCode: { type: String, trim: true, maxlength: 20, default: '' },
    country: { type: String, trim: true, maxlength: 60, default: '' },
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Linked User account is required'],
      unique: true,
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Employee ID must be at least 2 characters'],
      maxlength: [30, 'Employee ID cannot exceed 30 characters'],
      match: [
        /^[A-Z0-9_-]+$/,
        'Employee ID may only contain letters, numbers, hyphens, and underscores',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
      match: [
        /^[0-9+\-\s()]{7,20}$/,
        'Please provide a valid phone number',
      ],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      minlength: [2, 'Department must be at least 2 characters'],
      maxlength: [60, 'Department cannot exceed 60 characters'],
      index: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      minlength: [2, 'Designation must be at least 2 characters'],
      maxlength: [80, 'Designation cannot exceed 80 characters'],
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required'],
    },
    employmentStatus: {
      type: String,
      enum: {
        values: EMPLOYMENT_STATUSES,
        message: `Employment status must be one of: ${EMPLOYMENT_STATUSES.join(', ')}`,
      },
      default: 'active',
      index: true,
    },
    address: {
      type: addressSchema,
      default: () => ({}),
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

employeeSchema.index({ department: 1, employmentStatus: 1 });

/**
 * Formats an Employee document (with populated `user`) into a safe API object.
 * Never exposes password hashes, reset tokens, or tokenVersion.
 */
employeeSchema.methods.toSafeObject = function toSafeObject() {
  const populatedUser =
    this.user && typeof this.user === 'object' && 'email' in this.user ? this.user : null;

  return {
    id: this._id,
    userId: populatedUser ? populatedUser._id : this.user,
    employeeId: this.employeeId,
    fullName: populatedUser ? populatedUser.name : null,
    email: populatedUser ? populatedUser.email : null,
    role: populatedUser ? populatedUser.role : null,
    isAccountActive: populatedUser ? populatedUser.isActive : null,
    phone: this.phone,
    department: this.department,
    designation: this.designation,
    joiningDate: this.joiningDate,
    employmentStatus: this.employmentStatus,
    address: {
      street: this.address?.street || '',
      city: this.address?.city || '',
      state: this.address?.state || '',
      postalCode: this.address?.postalCode || '',
      country: this.address?.country || '',
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
