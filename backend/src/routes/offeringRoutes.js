import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  createProgrammeOffering,
  listProgrammeOfferings,
  getProgrammeOfferingById,
  updateProgrammeOffering,
} from '../services/programmeService.js';

const router = Router();

const offeringSchema = z.object({
  clubId: z.string().optional().nullable(),
  title: z.string().min(3).max(200),
  titleTa: z.string().max(200).optional(),
  category: z.string().min(2),
  description: z.string().min(10).max(3000),
  descriptionTa: z.string().max(3000).optional(),
  expertise: z.array(z.string()).optional(),
  learningObjectives: z.array(z.string()).optional(),
  targetClasses: z.string().min(1),
  teamCapacity: z.number().int().min(1).max(100),
  durationHours: z.number().min(0.5).max(40),
  requiredResources: z.array(z.string()).optional(),
  preferredDates: z.array(z.string().or(z.date())).optional(),
  language: z.array(z.enum(['English', 'Tamil', 'Bilingual'])).optional(),
  serviceLocation: z.string().optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listProgrammeOfferings({
      search: req.query.search,
      category: req.query.category,
      status: req.query.status || 'active',
      location: req.query.location,
      institutionId: req.query.institutionId,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 10, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('college_management'),
  validate(offeringSchema),
  asyncHandler(async (req, res) => {
    const offering = await createProgrammeOffering(req.user, req.body, req.ip);
    res.status(201).json({ success: true, data: { offering } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const offering = await getProgrammeOfferingById(req.params.id);
    res.json({ success: true, data: { offering } });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRole('college_management'),
  validate(offeringSchema.partial()),
  asyncHandler(async (req, res) => {
    const offering = await updateProgrammeOffering(req.user, req.params.id, req.body);
    res.json({ success: true, data: { offering } });
  })
);

export default router;
