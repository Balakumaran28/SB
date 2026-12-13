import { AuditLog } from '../models/AuditLog.js';

export async function logAudit({
  actorId = null,
  actorRole = 'system',
  action,
  resourceType,
  resourceId = null,
  details = {},
  ipAddress = '',
}) {
  try {
    await AuditLog.create({
      actorId,
      actorRole,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[AuditLog Error]', err.message);
    }
  }
}
