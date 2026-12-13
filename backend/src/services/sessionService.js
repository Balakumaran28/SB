import { Session } from '../models/Session.js';
import { Proposal } from '../models/Proposal.js';
import { Negotiation } from '../models/Negotiation.js';
import { ApprovalRecord } from '../models/ApprovalRecord.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { AppError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

export async function createSession(user, data) {
  const proposal = await Proposal.findById(data.proposalId)
    .populate('requestId')
    .populate('offeringId')
    .populate('schoolId')
    .populate('institutionId');

  if (!proposal) {
    throw new AppError('Proposal not found', 404, 'NOT_FOUND');
  }

  // Verify participant
  if (user.role === 'school_management') {
    const school = await School.findOne({ managedBy: user._id });
    if (!school || proposal.schoolId._id.toString() !== school._id.toString()) {
      throw new AppError('Not authorised for this proposal', 403, 'FORBIDDEN');
    }
  } else if (user.role === 'college_management') {
    const inst = await Institution.findOne({ managedBy: user._id });
    if (!inst || proposal.institutionId._id.toString() !== inst._id.toString()) {
      throw new AppError('Not authorised for this proposal', 403, 'FORBIDDEN');
    }
  } else if (user.role !== 'platform_admin') {
    throw new AppError('Not authorised to schedule sessions', 403, 'FORBIDDEN');
  }

  // Check mutual negotiation confirmation
  const negotiation = await Negotiation.findOne({ proposalId: proposal._id });
  if (!negotiation || negotiation.status !== 'mutually_confirmed') {
    throw new AppError(
      'Both school and college must mutually confirm terms in the negotiation workspace before scheduling a final session',
      400,
      'NEGOTIATION_NOT_CONFIRMED'
    );
  }

  // Check government permission gate
  const permission = await ApprovalRecord.findOne({ proposalId: proposal._id });
  if (
    permission &&
    permission.permissionRequired &&
    !['approved', 'not_required'].includes(permission.status)
  ) {
    throw new AppError(
      `Cannot confirm final programme session while permission status is "${permission.status}". Applicable permission must be approved or marked not required.`,
      400,
      'PERMISSION_UNRESOLVED'
    );
  }

  const title =
    data.title ||
    proposal.requestId?.title ||
    proposal.offeringId?.title ||
    'SchoolBridge Programme Session';

  const session = await Session.create({
    proposalId: proposal._id,
    schoolId: proposal.schoolId._id,
    institutionId: proposal.institutionId._id,
    clubId: proposal.clubId || null,
    title,
    scheduledDate: data.scheduledDate || negotiation.confirmedDate || new Date(),
    startTime: data.startTime || '10:00',
    endTime: data.endTime || '12:00',
    venue: data.venue || negotiation.currentTerms?.venueRequirements || 'School Premises',
    assignedVolunteers: data.assignedVolunteers || [],
    status: 'confirmed',
  });

  await Promise.all([
    createNotification({
      userId: proposal.schoolId.managedBy,
      type: 'session_scheduled',
      title: 'Programme Session Confirmed',
      message: `Session "${session.title}" has been scheduled for ${new Date(session.scheduledDate).toDateString()}.`,
      relatedEntityType: 'Session',
      relatedEntityId: session._id,
    }),
    createNotification({
      userId: proposal.institutionId.managedBy,
      type: 'session_scheduled',
      title: 'Programme Session Confirmed',
      message: `Session "${session.title}" has been scheduled for ${new Date(session.scheduledDate).toDateString()}.`,
      relatedEntityType: 'Session',
      relatedEntityId: session._id,
    }),
  ]);

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'SESSION_CONFIRMED',
    resourceType: 'Session',
    resourceId: session._id,
    details: { scheduledDate: session.scheduledDate, title: session.title },
  });

  return session;
}

export async function listSessions(user, { status = '', page = 1, limit = 20 }) {
  const filter = {};
  if (status) filter.status = status;

  if (user.role === 'school_management') {
    const school = await School.findOne({ managedBy: user._id });
    if (!school) return { items: [], pagination: { page, limit, total: 0, pages: 0 } };
    filter.schoolId = school._id;
  } else if (user.role === 'college_management') {
    const inst = await Institution.findOne({ managedBy: user._id });
    if (!inst) return { items: [], pagination: { page, limit, total: 0, pages: 0 } };
    filter.institutionId = inst._id;
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Session.find(filter)
      .populate('schoolId', 'name nameTa district')
      .populate('institutionId', 'name nameTa district')
      .populate('clubId', 'name')
      .sort({ scheduledDate: 1 })
      .skip(skip)
      .limit(limit),
    Session.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getSessionById(user, sessionId) {
  const session = await Session.findById(sessionId)
    .populate('schoolId', 'name nameTa district address managedBy')
    .populate('institutionId', 'name nameTa district managedBy')
    .populate('clubId', 'name')
    .populate('proposalId');

  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  if (
    user.role === 'school_management' &&
    session.schoolId.managedBy.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }
  if (
    user.role === 'college_management' &&
    session.institutionId.managedBy.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }

  return session;
}

export async function updateSession(user, sessionId, data) {
  const session = await Session.findById(sessionId)
    .populate('schoolId')
    .populate('institutionId');

  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  const isSchoolOwner =
    user.role === 'school_management' &&
    session.schoolId.managedBy.toString() === user._id.toString();
  const isCollegeOwner =
    user.role === 'college_management' &&
    session.institutionId.managedBy.toString() === user._id.toString();

  if (!isSchoolOwner && !isCollegeOwner && user.role !== 'platform_admin') {
    throw new AppError('Not authorised to update this session', 403, 'FORBIDDEN');
  }

  if (data.scheduledDate) {
    session.scheduledDate = data.scheduledDate;
    session.status = 'rescheduled';
  }
  if (data.startTime) session.startTime = data.startTime;
  if (data.endTime) session.endTime = data.endTime;
  if (data.venue) session.venue = data.venue;
  if (data.assignedVolunteers) session.assignedVolunteers = data.assignedVolunteers;
  if (data.status && ['confirmed', 'rescheduled', 'in_progress', 'cancelled'].includes(data.status)) {
    session.status = data.status;
  }
  if (data.cancellationReason) session.cancellationReason = data.cancellationReason;

  await session.save();
  return session;
}
