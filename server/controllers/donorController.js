import User from '../models/User.js';
import Donor from '../models/Donor.js';
import QRCode from 'qrcode';
import { haversineDistance } from '../utils/geoUtils.js';
import { logActivity } from '../services/activityService.js';
import { computeCanonicalEventHash, anchorHash } from '../services/blockchainLedgerService.js';

export const createDonor = async (req, res) => {
  try {
    const {
      age, gender, lastDonationDate,
      surgeryLast6Months, infectiousDiseases, onMedication, recentTransfusion,
      weight, hemoglobinLevel
    } = req.body;
    const existing = await Donor.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Donor profile already exists' });
    }

    const qrCode = await QRCode.toDataURL(`DONOR:${req.user._id}`);
    const donor = await Donor.create({
      userId: req.user._id,
      age,
      gender,
      lastDonationDate,
      surgeryLast6Months: !!surgeryLast6Months,
      infectiousDiseases: !!infectiousDiseases,
      onMedication: !!onMedication,
      recentTransfusion: !!recentTransfusion,
      weight: weight || 60,
      hemoglobinLevel: hemoglobinLevel || 14,
      qrCode,
    });
    donor.checkEligibility();
    await donor.save();

    // Anchor Donor Registration Hash on blockchain
    try {
      const user = await User.findById(req.user._id);
      const timestamp = Date.now();
      const ledgerEvent = {
        eventType: 'DONOR_REGISTERED',
        recordType: 'Donor',
        recordId: donor._id,
        actorId: req.user._id,
        payload: {
          name: user.name,
          email: user.email,
          bloodGroup: user.bloodGroup,
          city: user.city,
          age: donor.age,
          gender: donor.gender,
          eligible: donor.eligible,
        },
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      donor.ledgerHash = ledgerHash;
      donor.ledgerTxId = chainTxId;
      donor.ledgerAnchoredAt = new Date(timestamp);
      await donor.save();
    } catch (blockchainErr) {
      console.warn('Ledger anchoring failed for donor registration (createDonor):', blockchainErr.message);
    }

    if (req.body.bloodGroup) {
      await User.findByIdAndUpdate(req.user._id, {
        bloodGroup: req.body.bloodGroup,
        city: req.body.city,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
      });
    }

    res.status(201).json({ success: true, donor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDonors = async (req, res) => {
  try {
    const donors = await Donor.find()
      .populate('userId', 'name email phone city bloodGroup availability latitude longitude verified')
      .sort('-createdAt');
    res.json({ success: true, count: donors.length, donors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDonorById = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).populate(
      'userId',
      'name email phone city bloodGroup availability latitude longitude verified'
    );
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });
    res.json({ success: true, donor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDonor = async (req, res) => {
  try {
    let donor = await Donor.findOne({ userId: req.user._id });
    if (!donor && req.user.role === 'admin') {
      donor = await Donor.findById(req.params.id);
    }
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });

    const {
      age, gender, lastDonationDate,
      surgeryLast6Months, infectiousDiseases, onMedication, recentTransfusion,
      weight, hemoglobinLevel
    } = req.body;

    if (age) donor.age = age;
    if (gender) donor.gender = gender;
    if (lastDonationDate !== undefined) donor.lastDonationDate = lastDonationDate;
    if (surgeryLast6Months !== undefined) donor.surgeryLast6Months = !!surgeryLast6Months;
    if (infectiousDiseases !== undefined) donor.infectiousDiseases = !!infectiousDiseases;
    if (onMedication !== undefined) donor.onMedication = !!onMedication;
    if (recentTransfusion !== undefined) donor.recentTransfusion = !!recentTransfusion;
    if (weight !== undefined) donor.weight = weight;
    if (hemoglobinLevel !== undefined) donor.hemoglobinLevel = hemoglobinLevel;

    donor.checkEligibility();
    await donor.save();

    const userUpdates = {};
    ['bloodGroup', 'city', 'latitude', 'longitude', 'phone', 'name'].forEach((f) => {
      if (req.body[f] !== undefined) userUpdates[f] = req.body[f];
    });
    if (Object.keys(userUpdates).length) {
      await User.findByIdAndUpdate(donor.userId, userUpdates);
    }

    res.json({ success: true, donor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });
    await logActivity(req.user._id, 'DELETE_DONOR', `Deleted donor ${req.params.id}`, req.ip);
    res.json({ success: true, message: 'Donor removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { availability },
      { new: true, runValidators: true }
    );
    res.json({ success: true, availability: user.availability });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getNearbyDonors = async (req, res) => {
  try {
    const { latitude, longitude, bloodGroup, maxDistance = 50 } = req.query;
    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'Latitude and longitude required' });
    }

    const query = { role: 'donor', availability: 'available', isActive: true };
    if (bloodGroup) query.bloodGroup = bloodGroup;

    const users = await User.find(query);
    const donorProfiles = await Donor.find({ userId: { $in: users.map((u) => u._id) }, eligible: true });

    const donorMap = new Map(donorProfiles.map((d) => [d.userId.toString(), d]));

    const results = users
      .filter((u) => donorMap.has(u._id.toString()))
      .map((u) => {
        const donor = donorMap.get(u._id.toString());
        const distance = haversineDistance(
          parseFloat(latitude),
          parseFloat(longitude),
          u.latitude,
          u.longitude
        );
        return {
          name: u.name,
          bloodGroup: u.bloodGroup,
          phone: u.phone,
          city: u.city,
          availability: u.availability,
          distance,
          lastDonationDate: donor.lastDonationDate,
          donationCount: donor.donationCount,
          verified: u.verified,
        };
      })
      .filter((d) => d.distance !== null && d.distance <= parseFloat(maxDistance))
      .sort((a, b) => a.distance - b.distance);

    res.json({ success: true, count: results.length, donors: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
