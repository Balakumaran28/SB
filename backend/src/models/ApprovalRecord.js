import mongoose from 'mongoose';

export const PERMISSION_STATUSES = [
  'not_required',
  'pending_submission',
  'submitted_externally',
  'under_review',
  'additional_info_required',
  'approved',
  'rejected',
];

const permissionHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: PERMISSION_STATUSES,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const approvalRecordSchema = new mongoose.Schema(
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
    permissionRequired: {
      type: Boolean,
      default: true,
    },
    responsibleAuthority: {
      type: String,
      trim: true,
      default: 'Chief Educational Officer (CEO) / DEO Office',
    },
    externalReferenceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: PERMISSION_STATUSES,
      default: 'pending_submission',
    },
    supportingDocuments: [
      {
        filename: String,
        originalName: String,
        mimeType: String,
        size: Number,
        path: String,
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    history: {
      type: [permissionHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

approvalRecordSchema.index({ status: 1 });
approvalRecordSchema.index({ schoolId: 1, status: 1 });

export const ApprovalRecord = mongoose.model('ApprovalRecord', approvalRecordSchema);
