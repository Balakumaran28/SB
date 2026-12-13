import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  registerUser,
  loginUser,
  getCookieOptions,
  requestPasswordReset,
  resetPassword,
  updateUserProfile,
} from '../services/authService.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(['school_management', 'college_management', 'government_oversight', 'platform_admin']),
  designation: z.string().max(120).optional(),
  preferredLanguage: z.enum(['en', 'ta']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const forgotSchema = z.object({
  email: z.string().email(),
});

const resetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8).max(100),
});

const profileUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  designation: z.string().max(120).optional(),
  preferredLanguage: z.enum(['en', 'ta']).optional(),
});

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a school or college management account
 *     tags: [Auth]
 */
router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { user, token } = await registerUser({
      ...req.body,
      ipAddress: req.ip,
    });
    res.cookie('sb_token', token, getCookieOptions());
    res.status(201).json({ success: true, data: { user, token } });
  })
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in with email and password
 *     tags: [Auth]
 */
router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { user, token } = await loginUser({
      ...req.body,
      ipAddress: req.ip,
    });
    res.cookie('sb_token', token, getCookieOptions());
    res.json({ success: true, data: { user, token } });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie('sb_token', { ...getCookieOptions(), maxAge: 0 });
  res.json({ success: true, data: { message: 'Logged out successfully' } });
});

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: { user: req.user.toSafeJSON() } });
  })
);

router.patch(
  '/me',
  authenticate,
  validate(profileUpdateSchema),
  asyncHandler(async (req, res) => {
    const user = await updateUserProfile(req.user._id, req.body);
    res.json({ success: true, data: { user } });
  })
);

router.post(
  '/forgot-password',
  validate(forgotSchema),
  asyncHandler(async (req, res) => {
    const result = await requestPasswordReset(req.body.email);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/reset-password',
  validate(resetSchema),
  asyncHandler(async (req, res) => {
    const result = await resetPassword(req.body);
    res.json({ success: true, data: result });
  })
);

export default router;
