import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { ProgrammeOffering } from '../models/ProgrammeOffering.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { Club } from '../models/Club.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAudit } from './auditService.js';

export async function createProgrammeRequest(user, data, ipAddress = '') {
  const school = await School.findOne({ managedBy: user._id });
  if (!school) {
    throw new AppError('Please complete your school profile before publishing a programme request', 400, 'PROFILE_INCOMPLETE');
  }

  const request = await ProgrammeRequest.create({
    ...data,
    schoolId: school._id,
    createdBy: user._id,
    district: school.district,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PROGRAMME_REQUEST_CREATED',
    resourceType: 'ProgrammeRequest',
    resourceId: request._id,
    details: { title: request.title, category: request.category },
    ipAddress,
  });

  return request;
}

export async function listProgrammeRequests({
  search = '',
  category = '',
  status = '',
  district = '',
  schoolId = '',
  sortBy = 'createdAt',
  sortOrder = 'desc',
  page = 1,
  limit = 10,
}) {
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (district) filter.district = new RegExp(district, 'i');
  if (schoolId) filter.schoolId = schoolId;
  if (search) {
    filter.$or = [
      { title: new RegExp(search, 'i') },
      { titleTa: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { category: new RegExp(search, 'i') },
    ];
  }

  const allowedSort = new Set(['createdAt', 'expectedStudentCount', 'durationHours', 'title']);
  const sortField = allowedSort.has(sortBy) ? sortBy : 'createdAt';
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ProgrammeRequest.find(filter)
      .populate('schoolId', 'name nameTa category district location verificationStatus')
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limit),
    ProgrammeRequest.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getProgrammeRequestById(id) {
  const reqDoc = await ProgrammeRequest.findById(id).populate(
    'schoolId',
    'name nameTa category district address location availableFacilities verificationStatus'
  );
  if (!reqDoc) {
    throw new AppError('Programme request not found', 404, 'NOT_FOUND');
  }
  return reqDoc;
}

export async function updateProgrammeRequest(user, id, data) {
  const school = await School.findOne({ managedBy: user._id });
  const reqDoc = await ProgrammeRequest.findById(id);
  if (!reqDoc) throw new AppError('Programme request not found', 404, 'NOT_FOUND');

  if (!school || reqDoc.schoolId.toString() !== school._id.toString()) {
    throw new AppError('You are not authorised to edit this programme request', 403, 'FORBIDDEN');
  }

  if (['completed', 'cancelled'].includes(reqDoc.status)) {
    throw new AppError(`Cannot modify a ${reqDoc.status} request`, 400, 'INVALID_STATUS_TRANSITION');
  }

  Object.assign(reqDoc, data);
  await reqDoc.save();
  return reqDoc;
}

export async function cancelProgrammeRequest(user, id) {
  const school = await School.findOne({ managedBy: user._id });
  const reqDoc = await ProgrammeRequest.findById(id);
  if (!reqDoc) throw new AppError('Programme request not found', 404, 'NOT_FOUND');

  if (!school || reqDoc.schoolId.toString() !== school._id.toString()) {
    throw new AppError('You are not authorised to cancel this programme request', 403, 'FORBIDDEN');
  }

  if (reqDoc.status === 'completed') {
    throw new AppError('Cannot cancel a completed programme request', 400, 'INVALID_STATUS_TRANSITION');
  }

  reqDoc.status = 'cancelled';
  await reqDoc.save();

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PROGRAMME_REQUEST_CANCELLED',
    resourceType: 'ProgrammeRequest',
    resourceId: reqDoc._id,
  });

  return reqDoc;
}

export async function createProgrammeOffering(user, data, ipAddress = '') {
  const institution = await Institution.findOne({ managedBy: user._id });
  if (!institution) {
    throw new AppError('Please complete your institution profile before publishing an offering', 400, 'PROFILE_INCOMPLETE');
  }

  if (data.clubId) {
    const club = await Club.findById(data.clubId);
    if (!club || club.institutionId.toString() !== institution._id.toString()) {
      throw new AppError('Invalid club selected for this institution', 400, 'INVALID_CLUB');
    }
  }

  const offering = await ProgrammeOffering.create({
    ...data,
    institutionId: institution._id,
    createdBy: user._id,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'PROGRAMME_OFFERING_CREATED',
    resourceType: 'ProgrammeOffering',
    resourceId: offering._id,
    details: { title: offering.title, category: offering.category },
    ipAddress,
  });

  return offering;
}

export async function listProgrammeOfferings({
  search = '',
  category = '',
  status = 'active',
  location = '',
  institutionId = '',
  page = 1,
  limit = 10,
}) {
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (location) filter.serviceLocation = new RegExp(location, 'i');
  if (institutionId) filter.institutionId = institutionId;
  if (search) {
    filter.$or = [
      { title: new RegExp(search, 'i') },
      { titleTa: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { expertise: { $elemMatch: { $regex: search, $options: 'i' } } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ProgrammeOffering.find(filter)
      .populate('institutionId', 'name nameTa district verificationStatus')
      .populate('clubId', 'name nameTa')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ProgrammeOffering.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getProgrammeOfferingById(id) {
  const offering = await ProgrammeOffering.findById(id)
    .populate('institutionId', 'name nameTa district location facultyCoordinator verificationStatus')
    .populate('clubId', 'name nameTa description expertiseCategories');
  if (!offering) {
    throw new AppError('Programme offering not found', 404, 'NOT_FOUND');
  }
  return offering;
}

export async function updateProgrammeOffering(user, id, data) {
  const institution = await Institution.findOne({ managedBy: user._id });
  const offering = await ProgrammeOffering.findById(id);
  if (!offering) throw new AppError('Programme offering not found', 404, 'NOT_FOUND');

  if (!institution || offering.institutionId.toString() !== institution._id.toString()) {
    throw new AppError('You are not authorised to edit this offering', 403, 'FORBIDDEN');
  }

  Object.assign(offering, data);
  await offering.save();
  return offering;
}
