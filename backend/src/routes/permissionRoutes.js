import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadPermissionDoc } from '../middleware/upload.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getPermissionByProposal,
  updatePermissionRecord,
  listPermissionRecords,
} from '../services/permissionService.js';

const router = Router();

const updatePermissionSchema = z.object({
  permissionRequired: z
    .union([z.boolean(), z.string().transform((v) => v === 'true')])
    .optional(),
  responsibleAuthority: z.string().max(200).optional(),
  externalReferenceNumber: z.string().max(120).optional(),
  status: z
    .enum([
      'not_required',
      'pending_submission',
      'submitted_externally',
      'under_review',
      'additional_info_required',
      'approved',
      'rejected',
    ])
    .optional(),
  remarks: z.string().max(1000).optional(),
  note: z.string().max(500).optional(),
});

router.get(
  '/',
  authenticate,
  requireRole('government_oversight', 'platform_admin'),
  asyncHandler(async (req, res) => {
    const data = await listPermissionRecords({
      status: req.query.status,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 15, 50),
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/:proposalId',
  authenticate,
  asyncHandler(async (req, res) => {
    const record = await getPermissionByProposal(req.user, req.params.proposalId);
    res.json({ success: true, data: { permission: record } });
  })
);

router.patch(
  '/:proposalId',
  authenticate,
  requireRole('school_management', 'college_management', 'platform_admin'),
  uploadPermissionDoc.array('documents', 3),
  validate(updatePermissionSchema),
  asyncHandler(async (req, res) => {
    const record = await updatePermissionRecord(req.user, req.params.proposalId, req.body, req.files);
    res.json({ success: true, data: { permission: record } });
  })
);

export default router;
