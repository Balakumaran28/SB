import mongoose from 'mongoose';

const representativeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, trim: true, default: 'Coordinator' },
    officialEmail: { type: String, trim: true, lowercase: true },
  },
  { _id: false }
);

const schoolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'School name is required'],
      trim: true,
      maxlength: 200,
    },
    nameTa: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    udiseCode: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    category: {
      type: String,
      enum: ['Primary', 'Middle', 'High School', 'Higher Secondary', 'Model School'],
      required: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      default: 'Coimbatore',
    },
    blockOrZone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      area: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
    },
    authorisedRepresentatives: {
      type: [representativeSchema],
      default: [],
    },
    contactInfo: {
      officialEmail: { type: String, trim: true, lowercase: true, default: '' },
      officePhone: { type: String, trim: true, default: '' },
    },
    availableFacilities: {
      type: [String],
      default: [],
    },
    studentStrength: {
      type: Number,
      min: 1,
      default: 200,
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

schoolSchema.index({ district: 1, verificationStatus: 1 });
schoolSchema.index({ managedBy: 1 });
schoolSchema.index({ name: 'text', 'location.area': 'text', district: 'text' });

export const School = mongoose.model('School', schoolSchema);
