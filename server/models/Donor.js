import mongoose from 'mongoose';

const donorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    age: { type: Number, required: true, min: 18, max: 60 },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    lastDonationDate: { type: Date, default: null },
    donationCount: { type: Number, default: 0 },
    eligible: { type: Boolean, default: true },
    qrCode: { type: String, default: '' },
    
    // Eligibility questionnaire fields
    surgeryLast6Months: { type: Boolean, default: false },
    infectiousDiseases: { type: Boolean, default: false },
    onMedication: { type: Boolean, default: false },
    recentTransfusion: { type: Boolean, default: false },
    weight: { type: Number, default: 60 },
    hemoglobinLevel: { type: Number, default: 14 },

    // Blockchain anchoring fields
    ledgerHash: { type: String, default: '' },
    ledgerTxId: { type: String, default: '' },
    ledgerAnchoredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

donorSchema.methods.checkEligibility = function () {
  if (this.age < 18 || this.age > 60) {
    this.eligible = false;
    return false;
  }
  if (this.weight && this.weight < 50) {
    this.eligible = false;
    return false;
  }
  if (this.hemoglobinLevel && this.hemoglobinLevel < 12.5) {
    this.eligible = false;
    return false;
  }
  if (this.surgeryLast6Months || this.infectiousDiseases || this.onMedication || this.recentTransfusion) {
    this.eligible = false;
    return false;
  }
  if (this.lastDonationDate) {
    const daysSince = (Date.now() - new Date(this.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 90) {
      this.eligible = false;
      return false;
    }
  }
  this.eligible = true;
  return true;
};

const Donor = mongoose.model('Donor', donorSchema);
export default Donor;
