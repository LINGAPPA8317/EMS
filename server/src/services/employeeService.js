import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { ROLES } from '../config/roles.js';
import { AppError } from '../middleware/errorHandler.js';

const USER_POPULATE_FIELDS = 'name email role isActive';

const sanitizeAddress = (address = {}) => ({
  street: (address?.street || '').trim(),
  city: (address?.city || '').trim(),
  state: (address?.state || '').trim(),
  postalCode: (address?.postalCode || '').trim(),
  country: (address?.country || '').trim(),
});

/**
 * Lists employees with search (name, email, employeeId), department/status filters, and pagination.
 */
export const listEmployees = async ({
  page = 1,
  limit = 10,
  search = '',
  department = '',
  employmentStatus = '',
}) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = {};

  if (department.trim()) {
    filter.department = department.trim();
  }

  if (employmentStatus.trim()) {
    filter.employmentStatus = employmentStatus.trim();
  }

  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const matchingUsers = await User.find({
      $or: [{ name: regex }, { email: regex }],
    }).select('_id');

    const matchingUserIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { employeeId: regex },
      { user: { $in: matchingUserIds } },
    ];
  }

  const [employees, total] = await Promise.all([
    Employee.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('user', USER_POPULATE_FIELDS),
    Employee.countDocuments(filter),
  ]);

  return {
    employees: employees.map((emp) => emp.toSafeObject()),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

/**
 * Retrieves a single employee record by its MongoDB ID.
 */
export const getEmployeeById = async (id) => {
  const employee = await Employee.findById(id).populate('user', USER_POPULATE_FIELDS);
  if (!employee) {
    throw new AppError('Employee not found.', 404);
  }
  return employee.toSafeObject();
};

/**
 * Retrieves the currently authenticated user's permitted employee profile.
 */
export const getEmployeeByUserId = async (userId) => {
  const employee = await Employee.findOne({ user: userId }).populate('user', USER_POPULATE_FIELDS);
  if (!employee) {
    return null;
  }
  return employee.toSafeObject();
};

/**
 * Creates a new Employee record linked 1-to-1 with a User account.
 * Prevents duplicate employeeId and duplicate email addresses.
 */
export const createEmployee = async ({
  userId,
  fullName,
  email,
  password,
  employeeId,
  phone,
  department,
  designation,
  joiningDate,
  employmentStatus = 'active',
  address,
  actingAdminId,
}) => {
  const normalizedEmployeeId = employeeId.trim().toUpperCase();

  const existingByEmpId = await Employee.findOne({ employeeId: normalizedEmployeeId });
  if (existingByEmpId) {
    throw new AppError(`Employee ID "${normalizedEmployeeId}" is already in use.`, 409);
  }

  let linkedUser = null;
  let createdNewUser = false;

  if (userId) {
    linkedUser = await User.findById(userId);
    if (!linkedUser) {
      throw new AppError('Selected user account was not found.', 404);
    }

    const existingEmployeeForUser = await Employee.findOne({ user: linkedUser._id });
    if (existingEmployeeForUser) {
      throw new AppError('This user account already has an employee profile.', 409);
    }
  } else {
    const normalizedEmail = email.trim().toLowerCase();
    const existingByEmail = await User.findOne({ email: normalizedEmail });
    if (existingByEmail) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    linkedUser = await User.create({
      name: fullName.trim(),
      email: normalizedEmail,
      password,
      role: ROLES.EMPLOYEE,
      isActive: true,
      createdBy: actingAdminId,
    });
    createdNewUser = true;
  }

  try {
    const employee = await Employee.create({
      user: linkedUser._id,
      employeeId: normalizedEmployeeId,
      phone: phone.trim(),
      department: department.trim(),
      designation: designation.trim(),
      joiningDate: new Date(joiningDate),
      employmentStatus,
      address: sanitizeAddress(address),
      createdBy: actingAdminId,
      updatedBy: actingAdminId,
    });

    await employee.populate('user', USER_POPULATE_FIELDS);
    return employee.toSafeObject();
  } catch (error) {
    // Roll back newly created User if Employee persistence fails
    if (createdNewUser && linkedUser?._id) {
      await User.findByIdAndDelete(linkedUser._id);
    }
    throw error;
  }
};

/**
 * Updates an existing Employee record and synced User identity fields (fullName, email).
 */
export const updateEmployee = async ({
  id,
  fullName,
  email,
  employeeId,
  phone,
  department,
  designation,
  joiningDate,
  employmentStatus,
  address,
  actingAdminId,
}) => {
  const employee = await Employee.findById(id).populate('user', USER_POPULATE_FIELDS);
  if (!employee) {
    throw new AppError('Employee not found.', 404);
  }

  const normalizedEmployeeId = employeeId.trim().toUpperCase();
  if (normalizedEmployeeId !== employee.employeeId) {
    const duplicateEmpId = await Employee.findOne({
      employeeId: normalizedEmployeeId,
      _id: { $ne: employee._id },
    });
    if (duplicateEmpId) {
      throw new AppError(`Employee ID "${normalizedEmployeeId}" is already in use.`, 409);
    }
    employee.employeeId = normalizedEmployeeId;
  }

  const linkedUser = await User.findById(employee.user._id);
  if (!linkedUser) {
    throw new AppError('Linked user account not found.', 404);
  }

  let userChanged = false;
  if (fullName !== undefined && fullName.trim() !== linkedUser.name) {
    linkedUser.name = fullName.trim();
    userChanged = true;
  }

  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== linkedUser.email) {
      const duplicateEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: linkedUser._id },
      });
      if (duplicateEmail) {
        throw new AppError('An account with this email address already exists.', 409);
      }
      linkedUser.email = normalizedEmail;
      userChanged = true;
    }
  }

  if (userChanged) {
    await linkedUser.save();
  }

  employee.phone = phone.trim();
  employee.department = department.trim();
  employee.designation = designation.trim();
  employee.joiningDate = new Date(joiningDate);
  if (employmentStatus !== undefined) {
    employee.employmentStatus = employmentStatus;
  }
  if (address !== undefined) {
    employee.address = sanitizeAddress(address);
  }
  employee.updatedBy = actingAdminId;

  await employee.save();
  await employee.populate('user', USER_POPULATE_FIELDS);

  return employee.toSafeObject();
};

/**
 * Deletes an Employee profile and deactivates its linked non-Admin login account.
 */
export const deleteEmployee = async ({ id, actingAdminId }) => {
  const employee = await Employee.findById(id).populate('user', USER_POPULATE_FIELDS);
  if (!employee) {
    throw new AppError('Employee not found.', 404);
  }

  const linkedUserId = employee.user?._id || employee.user;
  if (linkedUserId.toString() === actingAdminId.toString()) {
    throw new AppError('You cannot delete your own administrator employee record.', 400);
  }

  await Employee.findByIdAndDelete(employee._id);

  // Deactivate non-admin login access instead of silently leaving active orphaned credentials
  const linkedUser = await User.findById(linkedUserId);
  if (linkedUser && linkedUser.role !== ROLES.ADMIN) {
    linkedUser.isActive = false;
    linkedUser.tokenVersion += 1;
    await linkedUser.save({ validateBeforeSave: false });
  }

  return { id: employee._id, employeeId: employee.employeeId };
};
