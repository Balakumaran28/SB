import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getNegotiationByProposalId,
  addNegotiationAction,
} from '../services/negotiationService.js';

const router = Router();

const negotiationActionSchema = z.object({
  actionType: z.enum([
    'date_proposal',
    'counterproposal',
    'modification_request',
    'accept_terms',
    'reject',
    'reschedule_request',
    'cancel',
  ]),
  proposedDates: z.array(z.string().or(z.date())).optional(),
  durationHours: z.number().min(0.5).max(40).optional(),
  studentCapacity: z.number().int().min(1).max(2000).optional(),
  equipmentRequirements: z.array(z.string()).optional(),
  venueRequirements: z.string().max(500).optional(),
  confirmedDate: z.string().or(z.date()).optional(),
  message: z.string().max(1500).optional(),
});

router.get(
  '/:proposalId',
  authenticate,
  asyncHandler(async (req, res) => {
    const negotiation = await getNegotiationByProposalId(req.user, req.params.proposalId);
    res.json({ success: true, data: { negotiation } });
  })
);

router.post(
  '/:proposalId/actions',
  authenticate,
  requireRole('school_management', 'college_management', 'platform_admin'),
  validate(negotiationActionSchema),
  asyncHandler(async (req, res) => {
    const negotiation = await addNegotiationAction(req.user, req.params.proposalId, req.body);
    res.json({ success: true, data: { negotiation } });
  })
);

export default router;
