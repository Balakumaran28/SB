import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  recordAttendance,
  submitCompletionReport,
  confirmSchoolCompletion,
  submitFeedback,
  getSessionExecutionDetails,
} from '../services/executionService.js';

const router = Router();

const attendanceSchema = z.object({
  approximateStudentCount: z.number().int().min(0).max(5000),
  classGroupsAttended: z.array(z.string()).optional(),
  volunteersPresentCount: z.number().int().min(0).max(200),
  facultyPresentCount: z.number().int().min(0).max(50).optional(),
  notes: z.string().max(1000).optional(),
});

const completionSchema = z.object({
  summary: z.string().min(10).max(3000),
  topicsCovered: z.string().max(1500).optional(),
  outcomes: z.string().max(1500).optional(),
});

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  effectivenessRating: z.number().int().min(1).max(5).optional(),
  comments: z.string().min(5).max(2000),
  recommendations: z.string().max(1000).optional(),
});

router.get(
  '/:sessionId',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getSessionExecutionDetails(req.user, req.params.sessionId);
    res.json({ success: true, data });
  })
);

router.post(
  '/:sessionId/attendance',
  authenticate,
  requireRole('school_management', 'college_management', 'platform_admin'),
  validate(attendanceSchema),
  asyncHandler(async (req, res) => {
    const attendance = await recordAttendance(req.user, req.params.sessionId, req.body);
    res.json({ success: true, data: { attendance } });
  })
);

router.post(
  '/:sessionId/completion-report',
  authenticate,
  requireRole('college_management', 'school_management', 'platform_admin'),
  validate(completionSchema),
  asyncHandler(async (req, res) => {
    const session = await submitCompletionReport(req.user, req.params.sessionId, req.body);
    res.json({ success: true, data: { session } });
  })
);

router.post(
  '/:sessionId/confirm-completion',
  authenticate,
  requireRole('school_management'),
  asyncHandler(async (req, res) => {
    const session = await confirmSchoolCompletion(req.user, req.params.sessionId);
    res.json({ success: true, data: { session } });
  })
);

router.post(
  '/:sessionId/feedback',
  authenticate,
  requireRole('school_management', 'college_management'),
  validate(feedbackSchema),
  asyncHandler(async (req, res) => {
    const feedback = await submitFeedback(req.user, req.params.sessionId, req.body);
    res.json({ success: true, data: { feedback } });
  })
);

export default router;
