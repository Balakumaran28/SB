import { ApprovalRecord } from '../models/ApprovalRecord.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { AppError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

export async function getPermissionByProposal(user, proposalId) {
  const record = await ApprovalRecord.findOne({ proposalId })
    .populate('schoolId', 'name district managedBy')
    .populate('institutionId', 'name district managedBy')
    .populate('history.updatedBy', 'name role');

  if (!record) {
    throw new AppError('Permission record not found', 404, 'NOT_FOUND');
  }

  if (
    user.role === 'school_management' &&
    record.schoolId.managedBy.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }
  if (
    user.role === 'college_management' &&
    record.institutionId.managedBy.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }

  return record;
}

export async function updatePermissionRecord(user, proposalId, data, files = []) {
  const record = await ApprovalRecord.findOne({ proposalId })
    .populate('schoolId')
    .populate('institutionId');

  if (!record) {
    throw new AppError('Permission record not found', 404, 'NOT_FOUND');
  }

  if (user.role === 'school_management') {
    if (record.schoolId.managedBy.toString() !== user._id.toString()) {
      throw new AppError('You are not authorised to update this permission record', 403, 'FORBIDDEN');
    }
  } else if (user.role === 'college_management') {
    if (record.institutionId.managedBy.toString() !== user._id.toString()) {
      throw new AppError('You are not authorised to update this permission record', 403, 'FORBIDDEN');
    }
  } else if (user.role !== 'platform_admin') {
    throw new AppError('Government oversight cannot alter permission records directly', 403, 'FORBIDDEN');
  }

  if (data.permissionRequired !== undefined) record.permissionRequired = data.permissionRequired;
  if (data.responsibleAuthority !== undefined) record.responsibleAuthority = data.responsibleAuthority;
  if (data.externalReferenceNumber !== undefined) record.externalReferenceNumber = data.externalReferenceNumber;
  if (data.remarks !== undefined) record.remarks = data.remarks;

  if (data.status) {
    record.status = data.status;
    record.history.push({
      status: data.status,
      updatedBy: user._id,
      note: data.note || data.remarks || `Status updated to ${data.status}`,
    });
  }

  if (files && files.length > 0) {
    for (const file of files) {
      record.supportingDocuments.push({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: `/uploads/${file.filename}`,
        uploadedBy: user._id,
      });
    }
  }

  await record.save();

  const recipientId =
    user.role === 'school_management'
      ? record.institutionId.managedBy
      : record.schoolId.managedBy;

  if (recipientId) {
    await createNotification({
      userId: recipientId,
      type: 'permission_update',
      title: 'Permission Record Updated',
      message: `Permission status is now "${record.status}".`,
      relatedEntityType: 'ApprovalRecord',
      relatedEntityId: record._id,
    });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PERMISSION_RECORD_UPDATED',
    resourceType: 'ApprovalRecord',
    resourceId: record._id,
    details: { status: record.status, externalReferenceNumber: record.externalReferenceNumber },
  });

  return record;
}

export async function listPermissionRecords({ status = '', page = 1, limit = 15 }) {
  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ApprovalRecord.find(filter)
      .populate('schoolId', 'name district')
      .populate('institutionId', 'name district')
      .populate('proposalId', 'status')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    ApprovalRecord.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
