import mongoose from 'mongoose';

const clubSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Club name is required'],
      trim: true,
      maxlength: 150,
    },
    nameTa: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    expertiseCategories: {
      type: [String],
      default: [],
    },
    volunteerCapacity: {
      type: Number,
      min: 1,
      default: 10,
    },
    studentLeadName: {
      type: String,
      trim: true,
      default: '',
    },
    facultyAdvisorName: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

clubSchema.index({ institutionId: 1, isActive: 1 });

export const Club = mongoose.model('Club', clubSchema);
