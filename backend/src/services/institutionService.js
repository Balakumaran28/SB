import { Institution } from '../models/Institution.js';
import { Club } from '../models/Club.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAudit } from './auditService.js';

export async function createOrUpdateInstitution(user, data, ipAddress = '') {
  let institution = await Institution.findOne({ managedBy: user._id });
  const isNew = !institution;

  if (institution) {
    Object.assign(institution, data);
    await institution.save();
  } else {
    institution = await Institution.create({
      ...data,
      managedBy: user._id,
      verificationStatus: 'pending',
    });
    await User.findByIdAndUpdate(user._id, {
      organisationId: institution._id,
      organisationModel: 'Institution',
    });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: isNew ? 'INSTITUTION_CREATED' : 'INSTITUTION_UPDATED',
    resourceType: 'Institution',
    resourceId: institution._id,
    details: { name: institution.name },
    ipAddress,
  });

  return institution;
}

export async function getMyInstitution(userId) {
  return Institution.findOne({ managedBy: userId });
}

export async function listInstitutions({ search = '', district = '', verificationStatus = '', page = 1, limit = 12 }) {
  const filter = {};
  if (district) filter.district = new RegExp(district, 'i');
  if (verificationStatus) filter.verificationStatus = verificationStatus;
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { nameTa: new RegExp(search, 'i') },
      { expertiseCategories: { $elemMatch: { $regex: search, $options: 'i' } } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Institution.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Institution.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getInstitutionById(id) {
  const inst = await Institution.findById(id).populate('managedBy', 'name email designation');
  if (!inst) {
    throw new AppError('Institution not found', 404, 'NOT_FOUND');
  }
  const clubs = await Club.find({ institutionId: inst._id, isActive: true });
  return { institution: inst, clubs };
}

export async function createClub(user, data, ipAddress = '') {
  const institution = await Institution.findOne({ managedBy: user._id });
  if (!institution) {
    throw new AppError('Please complete your college/institution profile before registering a club', 400, 'PROFILE_INCOMPLETE');
  }

  const club = await Club.create({
    ...data,
    institutionId: institution._id,
    createdBy: user._id,
  });

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'CLUB_CREATED',
    resourceType: 'Club',
    resourceId: club._id,
    details: { name: club.name, institutionId: institution._id },
    ipAddress,
  });

  return club;
}

export async function listClubs({ institutionId = '', search = '', page = 1, limit = 20 }) {
  const filter = { isActive: true };
  if (institutionId) filter.institutionId = institutionId;
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { expertiseCategories: { $elemMatch: { $regex: search, $options: 'i' } } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Club.find(filter).populate('institutionId', 'name district').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Club.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function updateClub(user, clubId, data) {
  const institution = await Institution.findOne({ managedBy: user._id });
  const club = await Club.findById(clubId);
  if (!club) throw new AppError('Club not found', 404, 'NOT_FOUND');
  if (!institution || club.institutionId.toString() !== institution._id.toString()) {
    throw new AppError('You do not own this club', 403, 'FORBIDDEN');
  }

  Object.assign(club, data);
  await club.save();
  return club;
}

export async function deleteClub(user, clubId) {
  const institution = await Institution.findOne({ managedBy: user._id });
  const club = await Club.findById(clubId);
  if (!club) throw new AppError('Club not found', 404, 'NOT_FOUND');
  if (!institution || club.institutionId.toString() !== institution._id.toString()) {
    throw new AppError('You do not own this club', 403, 'FORBIDDEN');
  }
  club.isActive = false;
  await club.save();
  return { deleted: true };
}
