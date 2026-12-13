import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from './errorHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.sb_token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.userId);

  if (!user || !user.isActive) {
    throw new AppError('Account not found or deactivated', 401, 'UNAUTHORIZED');
  }

  if (user.verificationStatus === 'suspended' || user.verificationStatus === 'rejected') {
    throw new AppError('Account is suspended or rejected', 403, 'ACCOUNT_RESTRICTED');
  }

  req.user = user;
  next();
});

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN')
      );
    }
    next();
  };
}

export function requireVerified(req, _res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  if (req.user.verificationStatus !== 'verified') {
    return next(
      new AppError(
        'Your account is pending administrator verification',
        403,
        'ACCOUNT_UNVERIFIED'
      )
    );
  }
  next();
}
