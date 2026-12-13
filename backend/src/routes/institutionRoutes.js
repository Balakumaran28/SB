import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  createOrUpdateInstitution,
  getMyInstitution,
  listInstitutions,
  getInstitutionById,
} from '../services/institutionService.js';

const router = Router();

const institutionSchema = z.object({
  name: z.string().min(2).max(200),
  nameTa: z.string().max(200).optional(),
  institutionType: z
    .enum(['Engineering College', 'Arts & Science College', 'Polytechnic', 'University', 'Other'])
    .optional(),
  aisheCode: z.string().optional(),
  address: z.string().min(5),
  district: z.string().min(2).default('Coimbatore'),
  location: z
    .object({
      area: z.string().optional(),
      pincode: z.string().optional(),
    })
    .optional(),
  facultyCoordinator: z.object({
    name: z.string().min(2),
    department: z.string().optional(),
    officialEmail: z.string().email().optional().or(z.literal('')),
  }),
  expertiseCategories: z.array(z.string()).optional(),
  volunteerCapacity: z.number().int().min(1).optional(),
  serviceAreas: z.array(z.string()).optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listInstitutions({
      search: req.query.search,
      district: req.query.district,
      verificationStatus: req.query.verificationStatus,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 12, 50),
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/me',
  authenticate,
  requireRole('college_management'),
  asyncHandler(async (req, res) => {
    const institution = await getMyInstitution(req.user._id);
    res.json({ success: true, data: { institution } });
  })
);

router.put(
  '/me',
  authenticate,
  requireRole('college_management'),
  validate(institutionSchema),
  asyncHandler(async (req, res) => {
    const institution = await createOrUpdateInstitution(req.user, req.body, req.ip);
    res.json({ success: true, data: { institution } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getInstitutionById(req.params.id);
    res.json({ success: true, data });
  })
);

export default router;
