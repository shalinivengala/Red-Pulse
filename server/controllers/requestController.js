import BloodRequest from '../models/BloodRequest.js';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import { rankDonors, calculateEmergencyPriority } from '../utils/aiRanking.js';
import { createNotification, notifyNearbyDonors } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';
import { computeCanonicalEventHash, anchorHash } from '../services/blockchainLedgerService.js';


export const createRequest = async (req, res) => {
  try {
    const request = await BloodRequest.create({
      ...req.body,
      requesterId: req.user._id,
      priorityScore: calculateEmergencyPriority(req.body),
    });

    const io = req.app.get('io');
    const nearbyUsers = await User.find({
      role: 'donor',
      bloodGroup: request.bloodGroup,
      availability: 'available',
      isActive: true,
    }).limit(20);

    const donorProfiles = await Donor.find({
      userId: { $in: nearbyUsers.map((u) => u._id) },
      eligible: true,
    });

    const eligibleUserIds = new Set(donorProfiles.map((d) => d.userId.toString()));
    const nearbyDonors = nearbyUsers.filter((u) => eligibleUserIds.has(u._id.toString()));

    if (nearbyDonors.length && io) {
      await notifyNearbyDonors(io, nearbyDonors, request);
      request.status = 'notified';
      await request.save();
    }

    // Anchor ledger hash (local dev chain simulation)
    try {
      const timestamp = Date.now();
      const ledgerEvent = {
        eventType: 'REQUEST_CREATED',
        recordType: 'BloodRequest',
        recordId: request._id,
        actorId: req.user._id,
        payload: {
          bloodGroup: request.bloodGroup,
          units: request.units,
          hospital: request.hospital,
          location: request.location,
          urgency: request.urgency,
          requiredDate: request.requiredDate,
          status: request.status,
        },
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      request.ledgerHash = ledgerHash;
      request.ledgerTxId = chainTxId;
      request.ledgerAnchoredAt = new Date(timestamp);
      await request.save();
    } catch (e) {
      console.warn('Ledger anchoring failed (request create):', e.message);
    }

    await logActivity(req.user._id, 'CREATE_REQUEST', `Blood request ${request._id}`, req.ip);
    io?.emit('new_request', request);

    res.status(201).json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRequests = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'patient') filter.requesterId = req.user._id;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.urgency) filter.urgency = req.query.urgency;
    if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;

    const requests = await BloodRequest.find(filter)
      .populate('requesterId', 'name email phone')
      .populate('acceptedBy', 'name phone bloodGroup')
      .sort('-priorityScore -createdAt');

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRequestById = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id)
      .populate('requesterId', 'name email phone city')
      .populate('acceptedBy', 'name phone bloodGroup email');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateRequest = async (req, res) => {
  try {
    let request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const allowed = ['status', 'units', 'urgency', 'requiredDate', 'notes', 'hospital', 'location'];
    allowed.forEach((f) => {
      if (req.body[f] !== undefined) request[f] = req.body[f];
    });

    if (req.body.status === 'accepted' && req.user.role === 'donor') {
      request.acceptedBy = req.user._id;
      request.status = 'accepted';

      const io = req.app.get('io');
      await createNotification(io, {
        userId: request.requesterId,
        title: 'Donor Accepted Your Request',
        message: `${req.user.name} has accepted your blood request for ${request.bloodGroup}`,
        type: 'acceptance',
        relatedId: request._id,
      });
    }

    // If status changes to accepted, anchor it and save in one go
    if (req.body.status === 'accepted') {
      try {
        const timestamp = Date.now();
        const ledgerEvent = {
          eventType: 'REQUEST_ACCEPTED',
          recordType: 'BloodRequest',
          recordId: request._id,
          actorId: req.user._id,
          payload: {
            status: request.status,
            acceptedBy: request.acceptedBy,
            units: request.units,
            bloodGroup: request.bloodGroup,
          },
          timestamp,
        };

        const ledgerHash = computeCanonicalEventHash(ledgerEvent);
        const { chainTxId } = await anchorHash({ ledgerHash });

        request.ledgerHash = ledgerHash;
        request.ledgerTxId = chainTxId;
        request.ledgerAnchoredAt = new Date(timestamp);
      } catch (e) {
        console.warn('Ledger anchoring failed (request accept):', e.message);
      }
    }

    // Single save covers both the field updates and any ledger fields set above
    await request.save();
    res.json({ success: true, request });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    if (req.user.role !== 'admin' && request.requesterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await request.deleteOne();
    await logActivity(req.user._id, 'DELETE_REQUEST', `Deleted request ${req.params.id}`, req.ip);
    res.json({ success: true, message: 'Request deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const acceptRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.status === 'completed' || request.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Request already closed' });
    }

    request.status = 'accepted';
    request.acceptedBy = req.user._id;
    await request.save();

    const timestamp = Date.now();
    try {
      const ledgerEvent = {
        eventType: 'REQUEST_ACCEPTED',
        recordType: 'BloodRequest',
        recordId: request._id,
        actorId: req.user._id,
        payload: {
          status: request.status,
          acceptedBy: request.acceptedBy,
          units: request.units,
          bloodGroup: request.bloodGroup,
        },
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      request.ledgerHash = ledgerHash;
      request.ledgerTxId = chainTxId;
      request.ledgerAnchoredAt = new Date(timestamp);
      await request.save();
    } catch (e) {
      console.warn('Ledger anchoring failed (request accept):', e.message);
    }

    const io = req.app.get('io');
    await createNotification(io, {
      userId: request.requesterId,
      title: 'Donor Accepted Request',
      message: `${req.user.name} (${req.user.bloodGroup}) accepted your request`,
      type: 'acceptance',
      relatedId: request._id,
    });

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    request.status = 'rejected';
    await request.save();

    await logActivity(req.user._id, 'REJECT_REQUEST', `Rejected blood request ${request._id}`, req.ip);
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRecommendedDonors = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const lat = request.latitude || req.query.latitude;
    const lon = request.longitude || req.query.longitude;

    const users = await User.find({ role: 'donor', isActive: true, availability: 'available' });
    const donors = await Donor.find({ userId: { $in: users.map((u) => u._id) }, eligible: true }).populate(
      'userId',
      'name phone email bloodGroup city latitude longitude availability verified'
    );

    const ranked = rankDonors(donors, parseFloat(lat), parseFloat(lon), request.bloodGroup);

    res.json({
      success: true,
      count: ranked.length,
      recommendations: ranked.map((r, i) => ({
        rank: i + 1,
        donorId: r.user._id,
        name: r.user.name,
        email: r.user.email,
        phone: r.user.phone,
        bloodGroup: r.user.bloodGroup,
        city: r.user.city,
        availability: r.user.availability,
        distance: r.distance,
        score: r.score,
        responseRate: r.responseRate,
        reputationScore: r.reputationScore,
        breakdown: r.breakdown,
        verified: r.user.verified,
        donor: {
          _id: r.donor._id,
          age: r.donor.age,
          gender: r.donor.gender,
          lastDonationDate: r.donor.lastDonationDate,
          donationCount: r.donor.donationCount,
          eligible: r.donor.eligible,
          isEligible: r.donor.eligible,
        },
        user: {
          _id: r.user._id,
          name: r.user.name,
          email: r.user.email,
          phone: r.user.phone,
          bloodGroup: r.user.bloodGroup,
          city: r.user.city,
          availability: r.user.availability,
          verified: r.user.verified,
        },
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
