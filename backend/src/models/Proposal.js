import mongoose from 'mongoose';

export const PROPOSAL_STATUSES = [
  'submitted',
  'under_review',
  'modification_requested',
  'negotiating',
  'accepted',
  'rejected',
  'withdrawn',
];

const proposalSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProgrammeRequest',
      default: null,
    },
    offeringId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProgrammeOffering',
      default: null,
    },
    initiatedBy: {
      type: String,
      enum: ['college_to_request', 'school_to_offering'],
      required: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
    },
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
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    programmeOutline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    sessionStructure: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    volunteerCapacity: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    expectedStudentCount: {
      type: Number,
      min: 1,
      default: 40,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 40,
    },
    resourcesRequired: {
      type: [String],
      default: [],
    },
    proposedDates: {
      type: [Date],
      required: true,
    },
    additionalDetails: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    status: {
      type: String,
      enum: PROPOSAL_STATUSES,
      default: 'submitted',
    },
    schoolResponseNote: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

proposalSchema.index({ requestId: 1, status: 1 });
proposalSchema.index({ offeringId: 1, status: 1 });
proposalSchema.index({ schoolId: 1, status: 1 });
proposalSchema.index({ institutionId: 1, status: 1 });

export const Proposal = mongoose.model('Proposal', proposalSchema);
