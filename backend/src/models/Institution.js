import mongoose from 'mongoose';

const institutionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: 200,
    },
    nameTa: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    institutionType: {
      type: String,
      enum: ['Engineering College', 'Arts & Science College', 'Polytechnic', 'University', 'Other'],
      default: 'Engineering College',
    },
    aisheCode: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      default: 'Coimbatore',
    },
    location: {
      area: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
    },
    facultyCoordinator: {
      name: { type: String, required: true, trim: true },
      department: { type: String, trim: true, default: '' },
      officialEmail: { type: String, trim: true, lowercase: true, default: '' },
    },
    expertiseCategories: {
      type: [String],
      default: [],
    },
    volunteerCapacity: {
      type: Number,
      min: 1,
      default: 20,
    },
    serviceAreas: {
      type: [String],
      default: ['Coimbatore'],
    },
    previousProgrammesCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    managedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

institutionSchema.index({ district: 1, verificationStatus: 1 });
institutionSchema.index({ managedBy: 1 });
institutionSchema.index({ name: 'text', expertiseCategories: 'text', serviceAreas: 'text' });

export const Institution = mongoose.model('Institution', institutionSchema);
