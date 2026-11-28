import crypto from 'crypto';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ROLES } from '../config/roles.js';
import { AppError } from '../middleware/errorHandler.js';
import { signAccessToken } from '../utils/jwt.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

const hashResetToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

/**
 * Registers a new Employee account via public signup.
 * Role is always forced to EMPLOYEE on the server; Admin/HR roles cannot be self-assigned.
 */
export const registerEmployee = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: ROLES.EMPLOYEE,
    isActive: true,
    lastLoginAt: new Date(),
  });

  const token = signAccessToken(user);

  return {
    token,
    user: user.toSafeObject(),
  };
};

/**
 * Authenticates a user by email & password and issues a signed JWT.
 */
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signAccessToken(user);

  return {
    token,
    user: user.toSafeObject(),
  };
};

/**
 * Generates a short-lived password reset token, stores only its SHA-256 hash in DB.
 */
export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase(), isActive: true });

  // Always return silently if user does not exist to prevent account enumeration
  if (!user) {
    return null;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = hashResetToken(rawToken);
  user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;

  // In production, send resetUrl via an email provider (SMTP/SES/SendGrid).
  // In development, print it to the server terminal for local verification.
  if (env.nodeEnv === 'development') {
    console.log(`[DEV Password Reset] Email: ${user.email}`);
    console.log(`[DEV Password Reset] Reset URL: ${resetUrl}`);
  }

  return { resetUrl };
};

/**
 * Resets a user's password using a valid, unexpired reset token.
 */
export const resetPasswordWithToken = async ({ token, newPassword }) => {
  const hashedToken = hashResetToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
    isActive: true,
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.tokenVersion += 1; // Invalidate any existing JWT sessions
  await user.save();

  return user.toSafeObject();
};

/**
 * Allows an authenticated user to change their own password.
 */
export const changeUserPassword = async ({ userId, currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isCurrentValid = await user.comparePassword(currentPassword);
  if (!isCurrentValid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  user.password = newPassword;
  user.tokenVersion += 1; // Rotate tokenVersion so old tokens cannot be reused
  await user.save();

  const token = signAccessToken(user);

  return {
    token,
    user: user.toSafeObject(),
  };
};
