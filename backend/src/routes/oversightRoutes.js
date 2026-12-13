import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getOversightSummary, getAuditLogs } from '../services/oversightService.js';

const router = Router();

router.get(
  '/summary',
  authenticate,
  requireRole('government_oversight', 'platform_admin'),
  asyncHandler(async (_req, res) => {
    const data = await getOversightSummary();
    res.json({ success: true, data });
  })
);

router.get(
  '/audit-logs',
  authenticate,
  requireRole('government_oversight', 'platform_admin'),
  asyncHandler(async (req, res) => {
    const data = await getAuditLogs({
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 25, 100),
      resourceType: req.query.resourceType,
      action: req.query.action,
    });
    res.json({ success: true, data });
  })
);

export default router;
