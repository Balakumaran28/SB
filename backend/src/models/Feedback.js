import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    submittedByRole: {
      type: String,
      enum: ['school_management', 'college_management'],
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    effectivenessRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    comments: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    recommendations: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ sessionId: 1, submittedByRole: 1 }, { unique: true });

export const Feedback = mongoose.model('Feedback', feedbackSchema);
