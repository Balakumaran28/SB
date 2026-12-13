import { Proposal } from '../models/Proposal.js';
import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { ProgrammeOffering } from '../models/ProgrammeOffering.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { Negotiation } from '../models/Negotiation.js';
import { ApprovalRecord } from '../models/ApprovalRecord.js';
import { AppError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

export async function submitProposalForRequest(user, requestId, data, ipAddress = '') {
  const institution = await Institution.findOne({ managedBy: user._id });
  if (!institution) {
    throw new AppError('Please complete your institution profile first', 400, 'PROFILE_INCOMPLETE');
  }

  const request = await ProgrammeRequest.findById(requestId).populate('schoolId');
  if (!request) {
    throw new AppError('Programme request not found', 404, 'NOT_FOUND');
  }
  if (['completed', 'cancelled', 'confirmed'].includes(request.status)) {
    throw new AppError(`Cannot submit proposal for a ${request.status} request`, 400, 'INVALID_STATUS');
  }

  const proposal = await Proposal.create({
    requestId: request._id,
    initiatedBy: 'college_to_request',
    schoolId: request.schoolId._id,
    institutionId: institution._id,
    clubId: data.clubId || null,
    submittedBy: user._id,
    programmeOutline: data.programmeOutline,
    sessionStructure: data.sessionStructure,
    volunteerCapacity: data.volunteerCapacity,
    expectedStudentCount: data.expectedStudentCount || request.expectedStudentCount,
    durationHours: data.durationHours,
    resourcesRequired: data.resourcesRequired || [],
    proposedDates: data.proposedDates,
    additionalDetails: data.additionalDetails || '',
    status: 'submitted',
  });

  if (request.status === 'open') {
    request.status = 'in_review';
    await request.save();
  }

  await Negotiation.create({
    proposalId: proposal._id,
    schoolId: request.schoolId._id,
    institutionId: institution._id,
    currentTerms: {
      proposedDates: data.proposedDates,
      durationHours: data.durationHours,
      studentCapacity: data.expectedStudentCount || request.expectedStudentCount,
      equipmentRequirements: data.resourcesRequired || [],
      venueRequirements: 'School premises',
    },
    entries: [
      {
        actorId: user._id,
        actorRole: 'college_management',
        actionType: 'date_proposal',
        proposedDates: data.proposedDates,
        durationHours: data.durationHours,
        studentCapacity: data.expectedStudentCount || request.expectedStudentCount,
        equipmentRequirements: data.resourcesRequired || [],
        message: 'Initial proposal submitted by college.',
      },
    ],
  });

  await ApprovalRecord.create({
    proposalId: proposal._id,
    schoolId: request.schoolId._id,
    institutionId: institution._id,
    status: 'pending_submission',
    history: [
      {
        status: 'pending_submission',
        updatedBy: user._id,
        note: 'Permission record initialized upon proposal submission.',
      },
    ],
  });

  await createNotification({
    userId: request.createdBy,
    type: 'proposal_received',
    title: 'New Collaboration Proposal Received',
    message: `${institution.name} submitted a proposal for "${request.title}".`,
    relatedEntityType: 'Proposal',
    relatedEntityId: proposal._id,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PROPOSAL_SUBMITTED',
    resourceType: 'Proposal',
    resourceId: proposal._id,
    details: { requestId: request._id, institutionId: institution._id },
    ipAddress,
  });

  return proposal;
}

export async function expressInterestInOffering(user, offeringId, data, ipAddress = '') {
  const school = await School.findOne({ managedBy: user._id });
  if (!school) {
    throw new AppError('Please complete your school profile first', 400, 'PROFILE_INCOMPLETE');
  }

  const offering = await ProgrammeOffering.findById(offeringId).populate('institutionId');
  if (!offering || offering.status !== 'active') {
    throw new AppError('Programme offering not found or inactive', 404, 'NOT_FOUND');
  }

  const proposal = await Proposal.create({
    offeringId: offering._id,
    initiatedBy: 'school_to_offering',
    schoolId: school._id,
    institutionId: offering.institutionId._id,
    clubId: offering.clubId || null,
    submittedBy: user._id,
    programmeOutline: data.programmeOutline || offering.description,
    sessionStructure: data.sessionStructure || `Standard ${offering.durationHours}h session for ${offering.targetClasses}`,
    volunteerCapacity: offering.teamCapacity,
    expectedStudentCount: data.expectedStudentCount || 40,
    durationHours: data.durationHours || offering.durationHours,
    resourcesRequired: data.resourcesRequired || offering.requiredResources,
    proposedDates: data.proposedDates,
    additionalDetails: data.additionalDetails || '',
    status: 'submitted',
  });

  await Negotiation.create({
    proposalId: proposal._id,
    schoolId: school._id,
    institutionId: offering.institutionId._id,
    currentTerms: {
      proposedDates: data.proposedDates,
      durationHours: proposal.durationHours,
      studentCapacity: proposal.expectedStudentCount,
      equipmentRequirements: proposal.resourcesRequired,
      venueRequirements: data.venueRequirements || 'School premises',
    },
    entries: [
      {
        actorId: user._id,
        actorRole: 'school_management',
        actionType: 'date_proposal',
        proposedDates: data.proposedDates,
        durationHours: proposal.durationHours,
        studentCapacity: proposal.expectedStudentCount,
        message: 'School expressed interest in college programme offering.',
      },
    ],
  });

  await ApprovalRecord.create({
    proposalId: proposal._id,
    schoolId: school._id,
    institutionId: offering.institutionId._id,
    status: 'pending_submission',
    history: [
      {
        status: 'pending_submission',
        updatedBy: user._id,
        note: 'Permission record initialized upon school interest expression.',
      },
    ],
  });

  await createNotification({
    userId: offering.createdBy,
    type: 'proposal_received',
    title: 'School Expressed Interest in Your Programme',
    message: `${school.name} expressed interest in "${offering.title}".`,
    relatedEntityType: 'Proposal',
    relatedEntityId: proposal._id,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'OFFERING_INTEREST_SUBMITTED',
    resourceType: 'Proposal',
    resourceId: proposal._id,
    details: { offeringId: offering._id, schoolId: school._id },
    ipAddress,
  });

  return proposal;
}

export async function listProposalsForUser(user, { status = '', page = 1, limit = 12 }) {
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
    Proposal.find(filter)
      .populate('requestId', 'title titleTa category status')
      .populate('offeringId', 'title titleTa category')
      .populate('schoolId', 'name nameTa district')
      .populate('institutionId', 'name nameTa district')
      .populate('clubId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Proposal.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getProposalById(user, proposalId) {
  const proposal = await Proposal.findById(proposalId)
    .populate('requestId')
    .populate('offeringId')
    .populate('schoolId')
    .populate('institutionId')
    .populate('clubId');

  if (!proposal) {
    throw new AppError('Proposal not found', 404, 'NOT_FOUND');
  }

  await verifyProposalAccess(user, proposal);
  return proposal;
}

export async function respondToProposal(user, proposalId, { action, note = '' }) {
  const proposal = await Proposal.findById(proposalId)
    .populate('schoolId')
    .populate('institutionId');

  if (!proposal) throw new AppError('Proposal not found', 404, 'NOT_FOUND');

  await verifyProposalParticipant(user, proposal);

  const actionMap = {
    accept: 'accepted',
    reject: 'rejected',
    request_modifications: 'modification_requested',
    negotiate: 'negotiating',
  };

  const nextStatus = actionMap[action];
  if (!nextStatus) {
    throw new AppError('Invalid proposal response action', 400, 'INVALID_ACTION');
  }

  proposal.status = nextStatus;
  if (note) proposal.schoolResponseNote = note;
  await proposal.save();

  if (proposal.requestId && nextStatus === 'negotiating') {
    await ProgrammeRequest.findByIdAndUpdate(proposal.requestId, { status: 'negotiating' });
  }

  const recipientUserId =
    user.role === 'school_management'
      ? proposal.institutionId.managedBy
      : proposal.schoolId.managedBy;

  await createNotification({
    userId: recipientUserId,
    type: 'proposal_updated',
    title: `Proposal ${nextStatus.replace('_', ' ')}`,
    message: note || `Proposal status updated to ${nextStatus}.`,
    relatedEntityType: 'Proposal',
    relatedEntityId: proposal._id,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: `PROPOSAL_${action.toUpperCase()}`,
    resourceType: 'Proposal',
    resourceId: proposal._id,
    details: { status: nextStatus, note },
  });

  return proposal;
}

export async function verifyProposalParticipant(user, proposal) {
  if (user.role === 'platform_admin') return;
  if (user.role === 'school_management') {
    const school = await School.findOne({ managedBy: user._id });
    if (!school || proposal.schoolId._id.toString() !== school._id.toString() && proposal.schoolId.toString() !== school._id.toString()) {
      throw new AppError('You are not a participant in this proposal', 403, 'FORBIDDEN');
    }
    return;
  }
  if (user.role === 'college_management') {
    const inst = await Institution.findOne({ managedBy: user._id });
    if (!inst || proposal.institutionId._id.toString() !== inst._id.toString() && proposal.institutionId.toString() !== inst._id.toString()) {
      throw new AppError('You are not a participant in this proposal', 403, 'FORBIDDEN');
    }
    return;
  }
  throw new AppError('Only school or college participants can modify proposals', 403, 'FORBIDDEN');
}

export async function verifyProposalAccess(user, proposal) {
  if (['platform_admin', 'government_oversight'].includes(user.role)) return;
  return verifyProposalParticipant(user, proposal);
}
