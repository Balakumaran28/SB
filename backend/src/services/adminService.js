import { User } from '../models/User.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { Category } from '../models/Category.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAudit } from './auditService.js';

export async function listUsers({ role = '', verificationStatus = '', page = 1, limit = 20 }) {
  const filter = {};
  if (role) filter.role = role;
  if (verificationStatus) filter.verificationStatus = verificationStatus;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: items.map((u) => u.toSafeJSON()),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function createAuthorisedUser(adminUser, data) {
  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    throw new AppError('User with this email already exists', 409, 'DUPLICATE_EMAIL');
  }

  const user = await User.create({
    name: data.name,
    email: data.email.toLowerCase(),
    password: data.password,
    role: data.role,
    designation: data.designation || '',
    verificationStatus: 'verified',
  });

  await logAudit({
    actorId: adminUser._id,
    actorRole: adminUser.role,
    action: 'ADMIN_USER_CREATED',
    resourceType: 'User',
    resourceId: user._id,
    details: { role: user.role, email: user.email },
  });

  return user.toSafeJSON();
}

export async function updateUserVerificationOrRole(adminUser, targetUserId, { verificationStatus, role, isActive }) {
  const user = await User.findById(targetUserId);
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');

  if (verificationStatus) user.verificationStatus = verificationStatus;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();

  await logAudit({
    actorId: adminUser._id,
    actorRole: adminUser.role,
    action: 'ADMIN_USER_UPDATED',
    resourceType: 'User',
    resourceId: user._id,
    details: { verificationStatus, role, isActive },
  });

  return user.toSafeJSON();
}

export async function verifyOrganisation(adminUser, { type, id, verificationStatus }) {
  const Model = type === 'school' ? School : Institution;
  const org = await Model.findByIdAndUpdate(
    id,
    { verificationStatus },
    { new: true, runValidators: true }
  );
  if (!org) throw new AppError(`${type} not found`, 404, 'NOT_FOUND');

  await logAudit({
    actorId: adminUser._id,
    actorRole: adminUser.role,
    action: `ADMIN_${type.toUpperCase()}_VERIFIED`,
    resourceType: type === 'school' ? 'School' : 'Institution',
    resourceId: org._id,
    details: { verificationStatus },
  });

  return org;
}

export async function listCategories() {
  return Category.find({ isActive: true }).sort({ name: 1 });
}

export async function createCategory(adminUser, data) {
  const category = await Category.create(data);
  await logAudit({
    actorId: adminUser._id,
    actorRole: adminUser.role,
    action: 'CATEGORY_CREATED',
    resourceType: 'Category',
    resourceId: category._id,
    details: { name: category.name },
  });
  return category;
}

export async function deleteCategory(adminUser, id) {
  const category = await Category.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!category) throw new AppError('Category not found', 404, 'NOT_FOUND');
  return category;
}
