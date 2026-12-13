import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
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
    approximateStudentCount: {
      type: Number,
      required: true,
      min: 0,
      max: 5000,
    },
    classGroupsAttended: {
      type: [String],
      default: [],
    },
    volunteersPresentCount: {
      type: Number,
      required: true,
      min: 0,
      max: 200,
    },
    facultyPresentCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({ schoolId: 1 });
attendanceSchema.index({ institutionId: 1 });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
