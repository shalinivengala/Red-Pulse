import Donation from '../models/Donation.js';
import BloodRequest from '../models/BloodRequest.js';
import { computeCanonicalEventHash, verifyAnchoredHash } from '../services/blockchainLedgerService.js';

const buildExpectedDonationLedgerEvent = (donation) => {
  // After patient verification, the stored ledgerHash is overwritten with the
  // DONATION_VERIFIED event hash.  We must rebuild the same event type that was
  // last anchored so the comparison produces the correct result.
  if (donation.verificationStatus === 'verified') {
    return {
      eventType: 'DONATION_VERIFIED',
      recordType: 'Donation',
      recordId: donation._id,
      actorId: donation.verifiedBy,
      payload: {
        certificateId: donation.certificateId,
        donorId: donation.donorId,
        patientId: donation.verifiedBy,
        bloodGroup: donation.bloodGroup,
        units: donation.units,
        hospital: donation.hospital,
        verifiedAt: donation.verifiedAt?.toISOString?.(),
      },
      timestamp: donation.ledgerAnchoredAt?.getTime?.() || null,
    };
  }

  // Pending donations — rebuild DONATION_CREATED event.
  // IMPORTANT: verificationStatus:'pending' was included in the original payload
  // and must be present here so the hash matches exactly.
  return {
    eventType: 'DONATION_CREATED',
    recordType: 'Donation',
    recordId: donation._id,
    actorId: donation.donorId,
    payload: {
      donorId: donation.donorId,
      recipientId: donation.recipientId,
      requestId: donation.requestId,
      bloodGroup: donation.bloodGroup,
      units: donation.units,
      hospital: donation.hospital,
      date: donation.date,
      certificateId: donation.certificateId,
      verificationStatus: 'pending',
    },
    timestamp: donation.ledgerAnchoredAt?.getTime?.() || null,
  };
};

const buildExpectedRequestLedgerEvent = (request) => {
  if (request.status === 'accepted' || request.status === 'completed') {
    return {
      eventType: 'REQUEST_ACCEPTED',
      recordType: 'BloodRequest',
      recordId: request._id,
      actorId: request.acceptedBy,
      payload: {
        status: request.status,
        acceptedBy: request.acceptedBy,
        units: request.units,
        bloodGroup: request.bloodGroup,
      },
      timestamp: request.ledgerAnchoredAt?.getTime?.() || null,
    };
  }
  return {
    eventType: 'REQUEST_CREATED',
    recordType: 'BloodRequest',
    recordId: request._id,
    actorId: request.requesterId,
    payload: {
      bloodGroup: request.bloodGroup,
      units: request.units,
      hospital: request.hospital,
      location: request.location,
      urgency: request.urgency,
      requiredDate: request.requiredDate,
      status: request.status,
    },
    timestamp: request.ledgerAnchoredAt?.getTime?.() || null,
  };
};

export const verifyDonationLedger = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });

    const expectedEvent = buildExpectedDonationLedgerEvent(donation);
    const expectedLedgerHash = computeCanonicalEventHash(expectedEvent);

    const result = await verifyAnchoredHash({
      expectedLedgerHash,
      storedLedgerHash: donation.ledgerHash,
      chainTxId: donation.ledgerTxId,
    });

    return res.json({ success: true, match: result.match, expectedLedgerHash, storedLedgerHash: donation.ledgerHash, chainTxId: donation.ledgerTxId });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

export const verifyRequestLedger = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const expectedEvent = buildExpectedRequestLedgerEvent(request);
    const expectedLedgerHash = computeCanonicalEventHash(expectedEvent);

    const result = await verifyAnchoredHash({
      expectedLedgerHash,
      storedLedgerHash: request.ledgerHash,
      chainTxId: request.ledgerTxId,
    });

    return res.json({ success: true, match: result.match, expectedLedgerHash, storedLedgerHash: request.ledgerHash, chainTxId: request.ledgerTxId });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

