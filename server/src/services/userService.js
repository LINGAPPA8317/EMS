import User from '../models/User.js';
import { ROLES } from '../config/roles.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Lists users with search, role/status filters, and pagination (Admin only).
 */
export const listUsers = async ({ page = 1, limit = 10, search = '', role = '', status = '' }) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const filter = {};

  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  if (role) {
    filter.role = role;
  }

  if (status === 'active') {
    filter.isActive = true;
  } else if (status === 'inactive') {
    filter.isActive = false;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit)
      .populate('createdBy', 'name email'),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map((u) => ({
      ...u.toSafeObject(),
      createdBy: u.createdBy
        ? { id: u.createdBy._id, name: u.createdBy.name, email: u.createdBy.email }
        : null,
    })),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

/**
 * Creates a new user account (Admin only).
 */
export const createUserAccount = async ({ name, email, password, role = ROLES.EMPLOYEE, adminId }) => {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('A user with this email address already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    createdBy: adminId,
  });

  return user.toSafeObject();
};

/**
 * Updates a user's role while protecting against demoting the last active Admin.
 */
export const updateUserRole = async ({ targetUserId, newRole, actingAdminId }) => {
  if (targetUserId === actingAdminId.toString() && newRole !== ROLES.ADMIN) {
    throw new AppError('You cannot remove your own Admin role.', 400);
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user.role === ROLES.ADMIN && newRole !== ROLES.ADMIN) {
    const activeAdminsCount = await User.countDocuments({ role: ROLES.ADMIN, isActive: true });
    if (activeAdminsCount <= 1) {
      throw new AppError('Cannot demote the last active Admin account.', 400);
    }
  }

  user.role = newRole;
  user.tokenVersion += 1; // Force re-authentication so new role claims take effect immediately
  await user.save();

  return user.toSafeObject();
};

/**
 * Activates or deactivates a user account without deleting records.
 */
export const updateUserStatus = async ({ targetUserId, isActive, actingAdminId }) => {
  if (targetUserId === actingAdminId.toString() && !isActive) {
    throw new AppError('You cannot deactivate your own Admin account.', 400);
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user.role === ROLES.ADMIN && !isActive) {
    const activeAdminsCount = await User.countDocuments({ role: ROLES.ADMIN, isActive: true });
    if (activeAdminsCount <= 1) {
      throw new AppError('Cannot deactivate the last active Admin account.', 400);
    }
  }

  user.isActive = isActive;
  if (!isActive) {
    user.tokenVersion += 1; // Immediately revoke active sessions
  }
  await user.save();

  return user.toSafeObject();
};
