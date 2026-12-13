import { School } from '../models/School.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAudit } from './auditService.js';

export async function createOrUpdateSchool(user, data, ipAddress = '') {
  let school = await School.findOne({ managedBy: user._id });
  const isNew = !school;

  if (school) {
    Object.assign(school, data);
    await school.save();
  } else {
    school = await School.create({
      ...data,
      managedBy: user._id,
      verificationStatus: 'pending',
    });
    await User.findByIdAndUpdate(user._id, {
      organisationId: school._id,
      organisationModel: 'School',
    });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: isNew ? 'SCHOOL_CREATED' : 'SCHOOL_UPDATED',
    resourceType: 'School',
    resourceId: school._id,
    details: { name: school.name, district: school.district },
    ipAddress,
  });

  return school;
}

export async function getMySchool(userId) {
  const school = await School.findOne({ managedBy: userId });
  return school;
}

export async function listSchools({ search = '', district = '', category = '', verificationStatus = '', page = 1, limit = 12 }) {
  const filter = {};
  if (district) filter.district = new RegExp(district, 'i');
  if (category) filter.category = category;
  if (verificationStatus) filter.verificationStatus = verificationStatus;
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { nameTa: new RegExp(search, 'i') },
      { udiseCode: new RegExp(search, 'i') },
      { 'location.area': new RegExp(search, 'i') },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    School.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    School.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getSchoolById(id) {
  const school = await School.findById(id).populate('managedBy', 'name email designation');
  if (!school) {
    throw new AppError('School not found', 404, 'NOT_FOUND');
  }
  return school;
}
