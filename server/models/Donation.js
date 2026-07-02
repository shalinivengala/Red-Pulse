import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest', default: null },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    units: { type: Number, required: true, min: 1 },
    hospital: { type: String, required: true },
    date: { type: Date, default: Date.now },
    certificateId: { type: String, default: '' },

    // Patient verification step
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified'],
      default: 'pending',
    },
    verifiedAt: { type: Date, default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // Full blockchain certificate record (populated after patient verification)
    blockchainData: {
      eventType: { type: String, default: '' },
      certificateId: { type: String, default: '' },
      anchoredAt: { type: Date, default: null },
      txId: { type: String, default: '' },
      hash: { type: String, default: '' },
    },

    // Blockchain anchoring (hash only)
    ledgerHash: { type: String, default: '' },
    ledgerTxId: { type: String, default: '' },
    ledgerAnchoredAt: { type: Date, default: null },
  },
  { timestamps: true }
);


const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
