import { Negotiation } from '../models/Negotiation.js';
import { Proposal } from '../models/Proposal.js';
import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { AppError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

async function checkNegotiationAccess(user, negotiation) {
  if (['platform_admin', 'government_oversight'].includes(user.role)) {
    return { canWrite: user.role === 'platform_admin' };
  }
  if (user.role === 'school_management') {
    const school = await School.findOne({ managedBy: user._id });
    const negSchoolId = (negotiation.schoolId?._id || negotiation.schoolId)?.toString();
    if (!school || negSchoolId !== school._id.toString()) {
      throw new AppError('Access denied to this negotiation', 403, 'FORBIDDEN');
    }
    return { canWrite: true };
  }
  if (user.role === 'college_management') {
    const inst = await Institution.findOne({ managedBy: user._id });
    const negInstId = (negotiation.institutionId?._id || negotiation.institutionId)?.toString();
    if (!inst || negInstId !== inst._id.toString()) {
      throw new AppError('Access denied to this negotiation', 403, 'FORBIDDEN');
    }
    return { canWrite: true };
  }
  throw new AppError('Access denied', 403, 'FORBIDDEN');
}

export async function getNegotiationByProposalId(user, proposalId) {
  const negotiation = await Negotiation.findOne({ proposalId })
    .populate('proposalId')
    .populate('schoolId', 'name nameTa district managedBy')
    .populate('institutionId', 'name nameTa district managedBy')
    .populate('entries.actorId', 'name role');

  if (!negotiation) {
    throw new AppError('Negotiation workspace not found', 404, 'NOT_FOUND');
  }

  await checkNegotiationAccess(user, negotiation);
  return negotiation;
}

export async function addNegotiationAction(user, proposalId, data) {
  const negotiation = await Negotiation.findOne({ proposalId });
  if (!negotiation) {
    throw new AppError('Negotiation workspace not found', 404, 'NOT_FOUND');
  }

  const { canWrite } = await checkNegotiationAccess(user, negotiation);
  if (!canWrite) {
    throw new AppError('Read-only access for oversight accounts', 403, 'FORBIDDEN');
  }

  if (['rejected', 'cancelled'].includes(negotiation.status) && data.actionType !== 'reschedule_request') {
    throw new AppError(`Negotiation is already ${negotiation.status}`, 400, 'INVALID_STATUS');
  }

  const entry = {
    actorId: user._id,
    actorRole: user.role,
    actionType: data.actionType,
    proposedDates: data.proposedDates || [],
    durationHours: data.durationHours,
    studentCapacity: data.studentCapacity,
    equipmentRequirements: data.equipmentRequirements || [],
    venueRequirements: data.venueRequirements || '',
    message: data.message || '',
  };

  negotiation.entries.push(entry);

  if (data.actionType === 'date_proposal' || data.actionType === 'counterproposal' || data.actionType === 'modification_request' || data.actionType === 'reschedule_request') {
    if (data.proposedDates?.length) negotiation.currentTerms.proposedDates = data.proposedDates;
    if (data.durationHours) negotiation.currentTerms.durationHours = data.durationHours;
    if (data.studentCapacity) negotiation.currentTerms.studentCapacity = data.studentCapacity;
    if (data.equipmentRequirements?.length) negotiation.currentTerms.equipmentRequirements = data.equipmentRequirements;
    if (data.venueRequirements) negotiation.currentTerms.venueRequirements = data.venueRequirements;

    // Reset mutual confirmation when terms change
    negotiation.schoolConfirmed = user.role === 'school_management';
    negotiation.collegeConfirmed = user.role === 'college_management';
    negotiation.status = 'active';

    await Proposal.findByIdAndUpdate(proposalId, { status: 'negotiating' });
  } else if (data.actionType === 'accept_terms') {
    if (user.role === 'school_management') negotiation.schoolConfirmed = true;
    if (user.role === 'college_management') negotiation.collegeConfirmed = true;

    if (data.confirmedDate) {
      negotiation.confirmedDate = new Date(data.confirmedDate);
    } else if (!negotiation.confirmedDate && negotiation.currentTerms.proposedDates.length > 0) {
      negotiation.confirmedDate = negotiation.currentTerms.proposedDates[0];
    }

    if (negotiation.schoolConfirmed && negotiation.collegeConfirmed) {
      negotiation.status = 'mutually_confirmed';
      const proposal = await Proposal.findByIdAndUpdate(proposalId, { status: 'accepted' }, { new: true });
      if (proposal?.requestId) {
        await ProgrammeRequest.findByIdAndUpdate(proposal.requestId, {
          status: 'confirmed',
          acceptedProposalId: proposal._id,
        });
      }
    }
  } else if (data.actionType === 'reject') {
    negotiation.status = 'rejected';
    await Proposal.findByIdAndUpdate(proposalId, { status: 'rejected' });
  } else if (data.actionType === 'cancel') {
    negotiation.status = 'cancelled';
    await Proposal.findByIdAndUpdate(proposalId, { status: 'withdrawn' });
  }

  await negotiation.save();

  const [school, institution] = await Promise.all([
    School.findById(negotiation.schoolId),
    Institution.findById(negotiation.institutionId),
  ]);

  const recipientUserId =
    user.role === 'school_management' ? institution?.managedBy : school?.managedBy;

  if (recipientUserId) {
    await createNotification({
      userId: recipientUserId,
      type: 'negotiation_update',
      title: `Negotiation Update: ${data.actionType.replace('_', ' ')}`,
      message: data.message || `Updated terms in negotiation workspace.`,
      relatedEntityType: 'Proposal',
      relatedEntityId: proposalId,
    });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: `NEGOTIATION_${data.actionType.toUpperCase()}`,
    resourceType: 'Negotiation',
    resourceId: negotiation._id,
    details: { proposalId, status: negotiation.status },
  });

  return getNegotiationByProposalId(user, proposalId);
}
