import mongoose from 'mongoose';

const negotiationEntrySchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorRole: {
      type: String,
      enum: ['school_management', 'college_management'],
      required: true,
    },
    actionType: {
      type: String,
      enum: [
        'date_proposal',
        'counterproposal',
        'modification_request',
        'accept_terms',
        'reject',
        'reschedule_request',
        'cancel',
      ],
      required: true,
    },
    proposedDates: {
      type: [Date],
      default: [],
    },
    durationHours: {
      type: Number,
      min: 0.5,
    },
    studentCapacity: {
      type: Number,
      min: 1,
    },
    equipmentRequirements: {
      type: [String],
      default: [],
    },
    venueRequirements: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const negotiationSchema = new mongoose.Schema(
  {
    proposalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Proposal',
      required: true,
      unique: true,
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
    currentTerms: {
      proposedDates: { type: [Date], default: [] },
      durationHours: { type: Number, default: 2 },
      studentCapacity: { type: Number, default: 40 },
      equipmentRequirements: { type: [String], default: [] },
      venueRequirements: { type: String, default: '' },
    },
    schoolConfirmed: {
      type: Boolean,
      default: false,
    },
    collegeConfirmed: {
      type: Boolean,
      default: false,
    },
    confirmedDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'mutually_confirmed', 'rejected', 'cancelled'],
      default: 'active',
    },
    entries: {
      type: [negotiationEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

negotiationSchema.index({ schoolId: 1, status: 1 });
negotiationSchema.index({ institutionId: 1, status: 1 });

export const Negotiation = mongoose.model('Negotiation', negotiationSchema);
