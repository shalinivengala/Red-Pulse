import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true,
  },
  unitsAvailable: { type: Number, required: true, min: 0, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
});

const bloodBankSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    location: { type: String, required: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    phone: { type: String, default: '' },
    inventory: [inventoryItemSchema],
  },
  { timestamps: true }
);

const BloodBank = mongoose.model('BloodBank', bloodBankSchema);
export default BloodBank;
