import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  createProgrammeRequest,
  listProgrammeRequests,
  getProgrammeRequestById,
  updateProgrammeRequest,
  cancelProgrammeRequest,
} from '../services/programmeService.js';

const router = Router();

const requestSchema = z.object({
  title: z.string().min(3).max(200),
  titleTa: z.string().max(200).optional(),
  category: z.string().min(2),
  description: z.string().min(10).max(3000),
  descriptionTa: z.string().max(3000).optional(),
  learningObjectives: z.array(z.string()).optional(),
  targetClasses: z.string().min(1),
  expectedStudentCount: z.number().int().min(1).max(2000),
  durationHours: z.number().min(0.5).max(40),
  preferredDateRange: z.object({
    startDate: z.string().or(z.date()),
    endDate: z.string().or(z.date()),
  }),
  languagePreference: z.array(z.enum(['English', 'Tamil', 'Bilingual'])).optional(),
  equipmentRequirements: z.array(z.string()).optional(),
  availableFacilities: z.array(z.string()).optional(),
  additionalNotes: z.string().max(1500).optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listProgrammeRequests({
      search: req.query.search,
      category: req.query.category,
      status: req.query.status,
      district: req.query.district,
      schoolId: req.query.schoolId,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 10, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('school_management'),
  validate(requestSchema),
  asyncHandler(async (req, res) => {
    const request = await createProgrammeRequest(req.user, req.body, req.ip);
    res.status(201).json({ success: true, data: { request } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const request = await getProgrammeRequestById(req.params.id);
    res.json({ success: true, data: { request } });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRole('school_management'),
  validate(requestSchema.partial()),
  asyncHandler(async (req, res) => {
    const request = await updateProgrammeRequest(req.user, req.params.id, req.body);
    res.json({ success: true, data: { request } });
  })
);

router.post(
  '/:id/cancel',
  authenticate,
  requireRole('school_management'),
  asyncHandler(async (req, res) => {
    const request = await cancelProgrammeRequest(req.user, req.params.id);
    res.json({ success: true, data: { request } });
  })
);

export default router;
