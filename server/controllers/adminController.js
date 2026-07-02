import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import BloodBank from '../models/BloodBank.js';
import ActivityLog from '../models/ActivityLog.js';
import { predictBloodDemand } from '../utils/aiRanking.js';
import PDFDocument from 'pdfkit';
import { logActivity } from '../services/activityService.js';
import { computeCanonicalEventHash, anchorHash } from '../services/blockchainLedgerService.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [totalDonors, activeRequests, completedDonations, hospitals, bloodBanks, pendingVerifications] =
      await Promise.all([
        Donor.countDocuments(),
        BloodRequest.countDocuments({ status: { $in: ['pending', 'notified', 'accepted'] } }),
        Donation.countDocuments(),
        User.countDocuments({ role: 'hospital' }),
        BloodBank.countDocuments(),
        User.countDocuments({ verified: false, role: { $in: ['donor', 'hospital'] } }),
      ]);

    res.json({
      success: true,
      stats: {
        totalDonors,
        activeRequests,
        completedDonations,
        hospitalsRegistered: hospitals,
        bloodBanksRegistered: bloodBanks,
        pendingVerifications,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const donations = await Donation.find({ date: { $gte: sixMonthsAgo } });
    const requests = await BloodRequest.find({ createdAt: { $gte: sixMonthsAgo } });
    const bloodBanks = await BloodBank.find();

    const monthlyDonations = {};
    donations.forEach((d) => {
      const key = `${new Date(d.date).getFullYear()}-${String(new Date(d.date).getMonth() + 1).padStart(2, '0')}`;
      monthlyDonations[key] = (monthlyDonations[key] || 0) + d.units;
    });

    const requestTrend = {};
    requests.forEach((r) => {
      const key = `${new Date(r.createdAt).getFullYear()}-${String(new Date(r.createdAt).getMonth() + 1).padStart(2, '0')}`;
      requestTrend[key] = (requestTrend[key] || 0) + 1;
    });

    const bloodGroupDemand = predictBloodDemand(requests, donations);

    const bloodGroupAvailability = {};
    bloodBanks.forEach((bb) => {
      bb.inventory.forEach((item) => {
        bloodGroupAvailability[item.bloodGroup] =
          (bloodGroupAvailability[item.bloodGroup] || 0) + item.unitsAvailable;
      });
    });

    res.json({
      success: true,
      analytics: { monthlyDonations, requestTrend, bloodGroupDemand, bloodGroupAvailability },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.verified !== undefined) filter.verified = req.query.verified === 'true';

    const users = await User.find(filter).select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyUser = async (req, res) => {
  try {
    const isVerified = req.body.verified ?? true;
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    user.verified = isVerified;
    await user.save();

    await logActivity(req.user._id, 'VERIFY_USER', `Verified user ${user._id} to ${isVerified}`, req.ip);

    // Anchor Verification Record on blockchain
    try {
      const timestamp = Date.now();
      const ledgerEvent = {
        eventType: 'USER_VERIFIED',
        recordType: 'User',
        recordId: user._id,
        actorId: req.user._id,
        payload: {
          userId: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          verified: user.verified,
        },
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      user.ledgerHash = ledgerHash;
      user.ledgerTxId = chainTxId;
      user.ledgerAnchoredAt = new Date(timestamp);
      await user.save();
    } catch (blockchainErr) {
      console.warn('Ledger anchoring failed for user verification:', blockchainErr.message);
    }

    const responseUser = user.toObject();
    delete responseUser.password;

    res.json({ success: true, user: responseUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user: { _id: user._id, isActive: user.isActive } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name email role')
      .sort('-createdAt')
      .limit(100);
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const exportReport = async (req, res) => {
  try {
    const [donors, requests, donations] = await Promise.all([
      Donor.countDocuments(),
      BloodRequest.countDocuments(),
      Donation.countDocuments(),
    ]);

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=blood-donation-report.pdf');
    doc.pipe(res);

    doc.fontSize(22).fillColor('#dc2626').text('Blood Donation Platform Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).fillColor('#000');
    doc.text(`Generated: ${new Date().toLocaleString()}`);
    doc.moveDown();
    doc.text(`Total Donors: ${donors}`);
    doc.text(`Total Requests: ${requests}`);
    doc.text(`Total Donations: ${donations}`);
    doc.end();

    await logActivity(req.user._id, 'EXPORT_REPORT', 'PDF report exported', req.ip);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFakeRequest = async (req, res) => {
  try {
    await BloodRequest.findByIdAndDelete(req.params.id);
    await logActivity(req.user._id, 'ADMIN_DELETE_REQUEST', `Removed fake request ${req.params.id}`, req.ip);
    res.json({ success: true, message: 'Request removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
