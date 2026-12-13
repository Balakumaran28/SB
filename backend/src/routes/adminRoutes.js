import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  listUsers,
  createAuthorisedUser,
  updateUserVerificationOrRole,
  verifyOrganisation,
  listCategories,
  createCategory,
  deleteCategory,
} from '../services/adminService.js';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(['school_management', 'college_management', 'government_oversight', 'platform_admin']),
  designation: z.string().max(120).optional(),
});

const updateUserSchema = z.object({
  verificationStatus: z.enum(['pending', 'verified', 'rejected', 'suspended']).optional(),
  role: z.enum(['school_management', 'college_management', 'government_oversight', 'platform_admin']).optional(),
  isActive: z.boolean().optional(),
});

const verifyOrgSchema = z.object({
  type: z.enum(['school', 'institution']),
  id: z.string().min(10),
  verificationStatus: z.enum(['pending', 'verified', 'rejected']),
});

const categorySchema = z.object({
  name: z.string().min(2).max(100),
  nameTa: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
});

// Public/authenticated read for categories
router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await listCategories();
    res.json({ success: true, data: { categories } });
  })
);

router.use(authenticate, requireRole('platform_admin'));

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const data = await listUsers({
      role: req.query.role,
      verificationStatus: req.query.verificationStatus,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 20, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/users',
  validate(createUserSchema),
  asyncHandler(async (req, res) => {
    const user = await createAuthorisedUser(req.user, req.body);
    res.status(201).json({ success: true, data: { user } });
  })
);

router.patch(
  '/users/:id',
  validate(updateUserSchema),
  asyncHandler(async (req, res) => {
    const user = await updateUserVerificationOrRole(req.user, req.params.id, req.body);
    res.json({ success: true, data: { user } });
  })
);

router.post(
  '/verify-organisation',
  validate(verifyOrgSchema),
  asyncHandler(async (req, res) => {
    const organisation = await verifyOrganisation(req.user, req.body);
    res.json({ success: true, data: { organisation } });
  })
);

router.post(
  '/categories',
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    const category = await createCategory(req.user, req.body);
    res.status(201).json({ success: true, data: { category } });
  })
);

router.delete(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const category = await deleteCategory(req.user, req.params.id);
    res.json({ success: true, data: { category } });
  })
);

export default router;
