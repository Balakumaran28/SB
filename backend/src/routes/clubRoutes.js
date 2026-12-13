import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createClub, listClubs, updateClub, deleteClub } from '../services/institutionService.js';

const router = Router();

const clubSchema = z.object({
  name: z.string().min(2).max(150),
  nameTa: z.string().max(150).optional(),
  description: z.string().max(1000).optional(),
  expertiseCategories: z.array(z.string()).optional(),
  volunteerCapacity: z.number().int().min(1).optional(),
  studentLeadName: z.string().optional(),
  facultyAdvisorName: z.string().optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listClubs({
      institutionId: req.query.institutionId,
      search: req.query.search,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 20, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('college_management'),
  validate(clubSchema),
  asyncHandler(async (req, res) => {
    const club = await createClub(req.user, req.body, req.ip);
    res.status(201).json({ success: true, data: { club } });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRole('college_management'),
  validate(clubSchema.partial()),
  asyncHandler(async (req, res) => {
    const club = await updateClub(req.user, req.params.id, req.body);
    res.json({ success: true, data: { club } });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireRole('college_management'),
  asyncHandler(async (req, res) => {
    const data = await deleteClub(req.user, req.params.id);
    res.json({ success: true, data });
  })
);

export default router;
