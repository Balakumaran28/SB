import { Notification } from '../models/Notification.js';

export async function createNotification({
  userId,
  type = 'system',
  title,
  message,
  relatedEntityType = '',
  relatedEntityId = null,
}) {
  if (!userId) return null;
  return Notification.create({
    userId,
    type,
    title,
    message,
    relatedEntityType,
    relatedEntityId,
  });
}

export async function getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false }) {
  const filter = { userId };
  if (unreadOnly) filter.isRead = false;

  const skip = (page - 1) * limit;
  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  return {
    items,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function markNotificationRead(userId, notificationId) {
  const notif = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
  return notif;
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  return { updated: true };
}
