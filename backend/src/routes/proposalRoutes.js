import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  submitProposalForRequest,
  expressInterestInOffering,
  listProposalsForUser,
  getProposalById,
  respondToProposal,
} from '../services/proposalService.js';

const router = Router();

const proposalSchema = z.object({
  clubId: z.string().optional().nullable(),
  programmeOutline: z.string().min(10).max(3000),
  sessionStructure: z.string().min(5).max(2000),
  volunteerCapacity: z.number().int().min(1).max(100),
  expectedStudentCount: z.number().int().min(1).optional(),
  durationHours: z.number().min(0.5).max(40),
  resourcesRequired: z.array(z.string()).optional(),
  proposedDates: z.array(z.string().or(z.date())).min(1),
  additionalDetails: z.string().max(1500).optional(),
});

const interestSchema = z.object({
  programmeOutline: z.string().max(3000).optional(),
  sessionStructure: z.string().max(2000).optional(),
  expectedStudentCount: z.number().int().min(1).optional(),
  durationHours: z.number().min(0.5).max(40).optional(),
  resourcesRequired: z.array(z.string()).optional(),
  proposedDates: z.array(z.string().or(z.date())).min(1),
  venueRequirements: z.string().optional(),
  additionalDetails: z.string().max(1500).optional(),
});

const respondSchema = z.object({
  action: z.enum(['accept', 'reject', 'request_modifications', 'negotiate']),
  note: z.string().max(1000).optional(),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listProposalsForUser(req.user, {
      status: req.query.status,
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 12, 50),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/for-request/:requestId',
  authenticate,
  requireRole('college_management'),
  validate(proposalSchema),
  asyncHandler(async (req, res) => {
    const proposal = await submitProposalForRequest(req.user, req.params.requestId, req.body, req.ip);
    res.status(201).json({ success: true, data: { proposal } });
  })
);

router.post(
  '/for-offering/:offeringId',
  authenticate,
  requireRole('school_management'),
  validate(interestSchema),
  asyncHandler(async (req, res) => {
    const proposal = await expressInterestInOffering(req.user, req.params.offeringId, req.body, req.ip);
    res.status(201).json({ success: true, data: { proposal } });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const proposal = await getProposalById(req.user, req.params.id);
    res.json({ success: true, data: { proposal } });
  })
);

router.post(
  '/:id/respond',
  authenticate,
  requireRole('school_management', 'college_management'),
  validate(respondSchema),
  asyncHandler(async (req, res) => {
    const proposal = await respondToProposal(req.user, req.params.id, req.body);
    res.json({ success: true, data: { proposal } });
  })
);

export default router;
