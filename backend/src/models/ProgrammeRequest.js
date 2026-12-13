import mongoose from 'mongoose';

export const REQUEST_STATUSES = [
  'open',
  'in_review',
  'negotiating',
  'confirmed',
  'completed',
  'cancelled',
];

const programmeRequestSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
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
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    descriptionTa: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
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
    expectedStudentCount: {
      type: Number,
      required: true,
      min: 1,
      max: 2000,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 40,
    },
    preferredDateRange: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    languagePreference: {
      type: [String],
      enum: ['English', 'Tamil', 'Bilingual'],
      default: ['Tamil', 'English'],
    },
    equipmentRequirements: {
      type: [String],
      default: [],
    },
    availableFacilities: {
      type: [String],
      default: [],
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    district: {
      type: String,
      default: 'Coimbatore',
      trim: true,
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'open',
    },
    acceptedProposalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Proposal',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

programmeRequestSchema.index({ status: 1, category: 1, district: 1 });
programmeRequestSchema.index({ schoolId: 1, status: 1 });
programmeRequestSchema.index({ title: 'text', description: 'text', category: 'text' });

export const ProgrammeRequest = mongoose.model('ProgrammeRequest', programmeRequestSchema);
