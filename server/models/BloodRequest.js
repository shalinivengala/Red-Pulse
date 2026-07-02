import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema(
  {
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    units: { type: Number, required: true, min: 1 },
    hospital: { type: String, required: true },
    location: { type: String, required: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    requiredDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'notified', 'accepted', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    priorityScore: { type: Number, default: 0 },
    contactPhone: { type: String, default: '' },
    notes: { type: String, default: '' },
    isSOS: { type: Boolean, default: false },

    // Blockchain anchoring (hash only)
    ledgerHash: { type: String, default: '' },
    ledgerTxId: { type: String, default: '' },
    ledgerAnchoredAt: { type: Date, default: null },
  },
  { timestamps: true }
);


bloodRequestSchema.pre('save', function (next) {
  const urgencyScores = { low: 1, medium: 2, high: 3, critical: 4 };
  let score = urgencyScores[this.urgency] || 2;
  if (this.isSOS) score += 2;
  const daysUntil = (new Date(this.requiredDate) - Date.now()) / (1000 * 60 * 60 * 24);
  if (daysUntil <= 1) score += 2;
  else if (daysUntil <= 3) score += 1;
  this.priorityScore = score;
  next();
});

const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);
export default BloodRequest;
