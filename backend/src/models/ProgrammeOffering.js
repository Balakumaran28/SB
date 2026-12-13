import mongoose from 'mongoose';

const programmeOfferingSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution',
      required: true,
    },
    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Club',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Programme title is required'],
      trim: true,
      maxlength: 200,
    },
    titleTa: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    descriptionTa: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },
    expertise: {
      type: [String],
      default: [],
    },
    learningObjectives: {
      type: [String],
      default: [],
    },
    targetClasses: {
      type: String,
      required: true,
      trim: true,
    },
    teamCapacity: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 40,
    },
    requiredResources: {
      type: [String],
      default: [],
    },
    preferredDates: {
      type: [Date],
      default: [],
    },
    language: {
      type: [String],
      enum: ['English', 'Tamil', 'Bilingual'],
      default: ['Tamil', 'English'],
    },
    serviceLocation: {
      type: String,
      default: 'Coimbatore',
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'archived'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

programmeOfferingSchema.index({ status: 1, category: 1, serviceLocation: 1 });
programmeOfferingSchema.index({ institutionId: 1 });
programmeOfferingSchema.index(
  { title: 'text', description: 'text', category: 'text' },
  { language_override: 'textSearchLang' }
);

export const ProgrammeOffering = mongoose.model('ProgrammeOffering', programmeOfferingSchema);
