import BloodBank from '../models/BloodBank.js';
import { logActivity } from '../services/activityService.js';

export const createBloodBank = async (req, res) => {
  try {
    const bloodBank = await BloodBank.create(req.body);
    res.status(201).json({ success: true, bloodBank });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBloodBanks = async (req, res) => {
  try {
    const filter = {};
    if (req.query.city) filter.location = new RegExp(req.query.city, 'i');

    const bloodBanks = await BloodBank.find(filter)
      .populate('userId', 'name email phone verified')
      .sort('-createdAt');

    res.json({ success: true, count: bloodBanks.length, bloodBanks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyBloodBank = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({ userId: req.user._id });
    if (!bloodBank) return res.status(404).json({ success: false, message: 'Blood bank not found' });
    res.json({ success: true, bloodBank });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBloodBank = async (req, res) => {
  try {
    let bloodBank = await BloodBank.findById(req.params.id);
    if (!bloodBank) bloodBank = await BloodBank.findOne({ userId: req.user._id });
    if (!bloodBank) return res.status(404).json({ success: false, message: 'Blood bank not found' });

    if (req.user.role !== 'admin' && bloodBank.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { name, location, phone, latitude, longitude, inventory } = req.body;
    if (name) bloodBank.name = name;
    if (location) bloodBank.location = location;
    if (phone) bloodBank.phone = phone;
    if (latitude) bloodBank.latitude = latitude;
    if (longitude) bloodBank.longitude = longitude;
    if (inventory) {
      inventory.forEach((item) => {
        const existing = bloodBank.inventory.find((i) => i.bloodGroup === item.bloodGroup);
        if (existing) {
          existing.unitsAvailable = item.unitsAvailable;
          existing.lastUpdated = Date.now();
        } else {
          bloodBank.inventory.push({ ...item, lastUpdated: Date.now() });
        }
      });
    }

    await bloodBank.save();
    await logActivity(req.user._id, 'UPDATE_BLOOD_BANK', `Updated inventory`, req.ip);
    res.json({ success: true, bloodBank });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBloodBank = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findByIdAndDelete(req.params.id);
    if (!bloodBank) return res.status(404).json({ success: false, message: 'Blood bank not found' });
    res.json({ success: true, message: 'Blood bank removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { bloodGroup, units, action = 'set' } = req.body;
    const bloodBank = await BloodBank.findOne({ userId: req.user._id });
    if (!bloodBank) return res.status(404).json({ success: false, message: 'Blood bank not found' });

    let item = bloodBank.inventory.find((i) => i.bloodGroup === bloodGroup);
    if (!item) {
      item = { bloodGroup, unitsAvailable: 0 };
      bloodBank.inventory.push(item);
    }

    if (action === 'add') item.unitsAvailable += units;
    else if (action === 'remove') item.unitsAvailable = Math.max(0, item.unitsAvailable - units);
    else item.unitsAvailable = units;

    item.lastUpdated = Date.now();
    await bloodBank.save();
    res.json({ success: true, bloodBank });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
