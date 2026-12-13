import mongoose from 'mongoose';

export const SESSION_STATUSES = [
  'scheduled',
  'confirmed',
  'rescheduled',
  'in_progress',
  'completed',
  'cancelled',
];

const sessionSchema = new mongoose.Schema(
  {
    proposalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Proposal',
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
    title: {
      type: String,
      required: true,
      trim: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      default: '10:00',
    },
    endTime: {
      type: String,
      required: true,
      default: '12:00',
    },
    venue: {
      type: String,
      trim: true,
      default: 'School Auditorium / Classroom',
    },
    assignedVolunteers: [
      {
        name: { type: String, required: true, trim: true },
        role: { type: String, trim: true, default: 'Student Volunteer' },
        department: { type: String, trim: true, default: '' },
      },
    ],
    status: {
      type: String,
      enum: SESSION_STATUSES,
      default: 'confirmed',
    },
    completionReport: {
      summary: { type: String, trim: true, default: '' },
      topicsCovered: { type: String, trim: true, default: '' },
      outcomes: { type: String, trim: true, default: '' },
      submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      submittedAt: { type: Date },
    },
    schoolCompletionConfirmed: {
      type: Boolean,
      default: false,
    },
    schoolCompletionConfirmedAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ schoolId: 1, scheduledDate: 1 });
sessionSchema.index({ institutionId: 1, scheduledDate: 1 });
sessionSchema.index({ status: 1, scheduledDate: 1 });

export const Session = mongoose.model('Session', sessionSchema);
