import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notificationService.js';

const router = Router();

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getUserNotifications(req.user._id, {
      page: Number(req.query.page) || 1,
      limit: Math.min(Number(req.query.limit) || 20, 50),
      unreadOnly: req.query.unreadOnly === 'true',
    });
    res.json({ success: true, data });
  })
);

router.patch(
  '/read-all',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await markAllNotificationsRead(req.user._id);
    res.json({ success: true, data });
  })
);

router.patch(
  '/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    const notification = await markNotificationRead(req.user._id, req.params.id);
    res.json({ success: true, data: { notification } });
  })
);

export default router;
