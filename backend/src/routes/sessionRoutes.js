import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  createSession,
  listSessions,
  getSessionById,
  updateSession,
} from '../services/sessionService.js';

const router = Router();

const createSessionSchema = z.object({
  proposalId: z.string().min(10),
  title: z.string().min(3).max(200).optional(),
  scheduledDate: z.string().or(z.date()).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  venue: z.string().max(300).optional(),
  assignedVolunteers: z
    .array(
      z.object({
        name: z.string().min(2),
        role: z.string().optional(),
        department: z.string().optional(),
      })
    )
    .optional(),
});

const updateSessionSchema = z.object({
  scheduledDate: z.string().or(z.date()).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  venue: z.string().max(300).optional(),
  assignedVolunteers: z
    .array(
      z.object({
        name: z.string().min(2),
        role: z.string().optional(),
        department: z.string().optional(),
      })
    )
    .optional(),
  status: z.enum(['confirmed', 'rescheduled', 'in_progress', 'cancelled']).optional(),
  cancellationReason: z.string().max(500).optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listSessions(req.user, {
      status: req.query.status,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 20, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('school_management', 'college_management', 'platform_admin'),
  validate(createSessionSchema),
  asyncHandler(async (req, res) => {
    const session = await createSession(req.user, req.body);
    res.status(201).json({ success: true, data: { session } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const session = await getSessionById(req.user, req.params.id);
    res.json({ success: true, data: { session } });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRole('school_management', 'college_management', 'platform_admin'),
  validate(updateSessionSchema),
  asyncHandler(async (req, res) => {
    const session = await updateSession(req.user, req.params.id, req.body);
    res.json({ success: true, data: { session } });
  })
);

export default router;
