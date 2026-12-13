import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  createOrUpdateSchool,
  getMySchool,
  listSchools,
  getSchoolById,
} from '../services/schoolService.js';

const router = Router();

const schoolSchema = z.object({
  name: z.string().min(2).max(200),
  nameTa: z.string().max(200).optional(),
  udiseCode: z.string().max(20).optional(),
  category: z.enum(['Primary', 'Middle', 'High School', 'Higher Secondary', 'Model School']),
  address: z.string().min(5),
  district: z.string().min(2).default('Coimbatore'),
  blockOrZone: z.string().optional(),
  location: z
    .object({
      area: z.string().optional(),
      pincode: z.string().optional(),
    })
    .optional(),
  authorisedRepresentatives: z
    .array(
      z.object({
        name: z.string().min(2),
        designation: z.string().optional(),
        officialEmail: z.string().email().optional().or(z.literal('')),
      })
    )
    .optional(),
  contactInfo: z
    .object({
      officialEmail: z.string().email().optional().or(z.literal('')),
      officePhone: z.string().optional(),
    })
    .optional(),
  availableFacilities: z.array(z.string()).optional(),
  studentStrength: z.number().int().min(1).optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listSchools({
      search: req.query.search,
      district: req.query.district,
      category: req.query.category,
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
  requireRole('school_management'),
  asyncHandler(async (req, res) => {
    const school = await getMySchool(req.user._id);
    res.json({ success: true, data: { school } });
  })
);

router.put(
  '/me',
  authenticate,
  requireRole('school_management'),
  validate(schoolSchema),
  asyncHandler(async (req, res) => {
    const school = await createOrUpdateSchool(req.user, req.body, req.ip);
    res.json({ success: true, data: { school } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const school = await getSchoolById(req.params.id);
    res.json({ success: true, data: { school } });
  })
);

export default router;
