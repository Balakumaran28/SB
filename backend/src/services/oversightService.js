import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { ProgrammeOffering } from '../models/ProgrammeOffering.js';
import { Proposal } from '../models/Proposal.js';
import { Session } from '../models/Session.js';
import { ApprovalRecord } from '../models/ApprovalRecord.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getOversightSummary() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    registeredSchools,
    registeredColleges,
    publishedRequests,
    publishedOfferings,
    activeProposals,
    confirmedSessions,
    completedProgrammes,
    pendingPermissionRecords,
    cancelledProgrammes,
    delayedProposals,
    requestsByCategory,
  ] = await Promise.all([
    School.countDocuments(),
    Institution.countDocuments(),
    ProgrammeRequest.countDocuments({ status: { $ne: 'cancelled' } }),
    ProgrammeOffering.countDocuments({ status: 'active' }),
    Proposal.countDocuments({ status: { $in: ['submitted', 'under_review', 'modification_requested', 'negotiating'] } }),
    Session.countDocuments({ status: { $in: ['scheduled', 'confirmed', 'rescheduled'] } }),
    Session.countDocuments({ status: 'completed' }),
    ApprovalRecord.countDocuments({
      permissionRequired: true,
      status: { $in: ['pending_submission', 'submitted_externally', 'under_review', 'additional_info_required'] },
    }),
    Session.countDocuments({ status: 'cancelled' }),
    Proposal.find({
      status: { $in: ['submitted', 'under_review', 'modification_requested', 'negotiating'] },
      updatedAt: { $lt: sevenDaysAgo },
    })
      .populate('schoolId', 'name district')
      .populate('institutionId', 'name district')
      .populate('requestId', 'title')
      .limit(10),
    ProgrammeRequest.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
  ]);

  return {
    metrics: {
      registeredSchools,
      registeredColleges,
      publishedRequests,
      publishedOfferings,
      activeProposals,
      confirmedSessions,
      completedProgrammes,
      pendingPermissionRecords,
      cancelledProgrammes,
      delayedCollaborationsCount: delayedProposals.length,
    },
    delayedCollaborations: delayedProposals,
    requestsByCategory: requestsByCategory.map((item) => ({
      category: item._id || 'Uncategorized',
      count: item.count,
    })),
  };
}

export async function getAuditLogs({ page = 1, limit = 25, resourceType = '', action = '' }) {
  const filter = {};
  if (resourceType) filter.resourceType = resourceType;
  if (action) filter.action = new RegExp(action, 'i');

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actorId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
