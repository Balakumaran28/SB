import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAudit } from './auditService.js';

export function signAuthToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export async function registerUser({ name, email, password, role, designation, preferredLanguage, ipAddress }) {
  if (role === 'government_oversight' || role === 'platform_admin') {
    throw new AppError(
      'Government oversight and administrator accounts require administrator-controlled provisioning and verification',
      403,
      'ROLE_RESTRICTED'
    );
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'DUPLICATE_EMAIL');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role,
    designation: designation || '',
    preferredLanguage: preferredLanguage || 'en',
    verificationStatus: 'verified',
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'USER_REGISTERED',
    resourceType: 'User',
    resourceId: user._id,
    details: { email: user.email, role: user.role },
    ipAddress,
  });

  const token = signAuthToken(user);
  return { user: user.toSafeJSON(), token };
}

export async function loginUser({ email, password, ipAddress }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Account has been deactivated', 403, 'ACCOUNT_DEACTIVATED');
  }

  if (user.verificationStatus === 'suspended' || user.verificationStatus === 'rejected') {
    throw new AppError('Account is suspended or rejected', 403, 'ACCOUNT_RESTRICTED');
  }

  if (user.verificationStatus === 'pending') {
    throw new AppError('Account is pending administrator verification', 403, 'ACCOUNT_PENDING');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  user.lastLoginAt = new Date();
  await user.save();

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'USER_LOGIN',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress,
  });

  const token = signAuthToken(user);
  return { user: user.toSafeJSON(), token };
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return { message: 'If an account with that email exists, a recovery token has been generated.' };
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PASSWORD_RESET_REQUESTED',
    resourceType: 'User',
    resourceId: user._id,
  });

  return {
    message: 'If an account with that email exists, a recovery token has been generated.',
    ...(env.nodeEnv !== 'production' ? { resetToken: rawToken } : {}),
  };
}

export async function resetPassword({ token, newPassword }) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Invalid or expired password reset token', 400, 'INVALID_RESET_TOKEN');
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PASSWORD_RESET_COMPLETED',
    resourceType: 'User',
    resourceId: user._id,
  });

  return { message: 'Password has been reset successfully' };
}

export async function updateUserProfile(userId, updates) {
  const allowed = {};
  if (updates.name !== undefined) allowed.name = updates.name;
  if (updates.designation !== undefined) allowed.designation = updates.designation;
  if (updates.preferredLanguage !== undefined) allowed.preferredLanguage = updates.preferredLanguage;

  const user = await User.findByIdAndUpdate(userId, allowed, { new: true, runValidators: true });
  if (!user) {
    throw new AppError('User not found', 404, 'NOT_FOUND');
  }
  return user.toSafeJSON();
}
