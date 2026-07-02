import Donation from '../models/Donation.js';
import Donor from '../models/Donor.js';
import BloodRequest from '../models/BloodRequest.js';
import User from '../models/User.js';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { createNotification } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';
import { computeCanonicalEventHash, anchorHash } from '../services/blockchainLedgerService.js';

// ---------------------------------------------------------------------------
// CREATE DONATION (Step 1 — patient confirms donation occurred, status=pending)
// ---------------------------------------------------------------------------
export const createDonation = async (req, res) => {
  try {
    const { donorId, recipientId, requestId, bloodGroup, units, hospital, date } = req.body;

    // Prevent duplicate donations for the same request
    if (requestId) {
      const existing = await Donation.findOne({ requestId });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Donation already recorded for this request',
          donation: existing,
        });
      }
    }

    const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Create donation with verificationStatus = 'pending'
    // Donor count is NOT incremented yet — that happens on patient verification
    const donation = await Donation.create({
      donorId: donorId || req.user._id,
      recipientId,
      requestId,
      bloodGroup,
      units,
      hospital,
      date: date || Date.now(),
      certificateId,
      verificationStatus: 'pending',
    });

    // Anchor an initial ledger event (creation)
    try {
      const timestamp = Date.now();
      const ledgerEvent = {
        eventType: 'DONATION_CREATED',
        recordType: 'Donation',
        recordId: donation._id,
        actorId: req.user._id,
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
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      donation.ledgerHash = ledgerHash;
      donation.ledgerTxId = chainTxId;
      donation.ledgerAnchoredAt = new Date(timestamp);
      await donation.save();
    } catch (e) {
      console.warn('Ledger anchoring failed (donation create):', e.message);
    }

    // Notify donor that a donation has been recorded (awaiting verification)
    try {
      const io = req.app.get('io');
      await createNotification(io, {
        userId: donation.donorId,
        title: 'Donation Recorded — Awaiting Verification',
        message: `Your blood donation of ${units} unit(s) of ${bloodGroup} at ${hospital} has been recorded. The patient will verify it shortly.`,
        type: 'info',
        relatedId: donation._id,
      });
    } catch (e) {
      console.warn('Notification failed (donation create):', e.message);
    }

    await logActivity(req.user._id, 'CREATE_DONATION', `Donation ${donation._id}`, req.ip);
    res.status(201).json({ success: true, donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------------------------------
// VERIFY DONATION (Step 2 — patient verifies that donation happened)
// Only callable by the patient (recipientId) or admin
// ---------------------------------------------------------------------------
export const verifyDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donorId', 'name bloodGroup email')
      .populate('recipientId', 'name email');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    if (donation.verificationStatus === 'verified') {
      return res.status(400).json({ success: false, message: 'Donation already verified' });
    }

    // Authorization: only the recipient (patient) or admin can verify
    const isRecipient =
      donation.recipientId &&
      (donation.recipientId._id?.toString() === req.user._id.toString() ||
        donation.recipientId.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isRecipient && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only the patient or admin can verify this donation' });
    }

    // --- Mark donation verified ---
    const verifiedAt = new Date();
    donation.verificationStatus = 'verified';
    donation.verifiedAt = verifiedAt;
    donation.verifiedBy = req.user._id;
    await donation.save();

    // --- Increment donor count ---
    const donorProfile = await Donor.findOne({ userId: donation.donorId._id || donation.donorId });
    if (donorProfile) {
      donorProfile.lastDonationDate = donation.date;
      donorProfile.donationCount += 1;
      donorProfile.checkEligibility();
      await donorProfile.save();
    }

    // --- Mark blood request as completed ---
    if (donation.requestId) {
      await BloodRequest.findByIdAndUpdate(donation.requestId, { status: 'completed' });
    }

    // --- Anchor VERIFIED event to blockchain ---
    let blockchainData = {
      eventType: 'DONATION_VERIFIED',
      certificateId: donation.certificateId,
      anchoredAt: verifiedAt,
      txId: '',
      hash: '',
    };

    try {
      const timestamp = verifiedAt.getTime();
      const ledgerEvent = {
        eventType: 'DONATION_VERIFIED',
        recordType: 'Donation',
        recordId: donation._id,
        actorId: req.user._id,
        payload: {
          certificateId: donation.certificateId,
          donorId: donation.donorId._id || donation.donorId,
          patientId: req.user._id,
          bloodGroup: donation.bloodGroup,
          units: donation.units,
          hospital: donation.hospital,
          verifiedAt: verifiedAt.toISOString(),
        },
        timestamp,
      };

      const ledgerHash = computeCanonicalEventHash(ledgerEvent);
      const { chainTxId } = await anchorHash({ ledgerHash });

      blockchainData.txId = chainTxId;
      blockchainData.hash = ledgerHash;

      donation.ledgerHash = ledgerHash;
      donation.ledgerTxId = chainTxId;
      donation.ledgerAnchoredAt = verifiedAt;
      donation.blockchainData = blockchainData;
      await donation.save();
    } catch (e) {
      console.warn('Ledger anchoring failed (donation verify):', e.message);
      // Still save partial blockchain data even if anchoring failed
      donation.blockchainData = blockchainData;
      await donation.save();
    }

    // --- Notify donor: donation verified, certificate ready ---
    try {
      const io = req.app.get('io');
      await createNotification(io, {
        userId: donation.donorId._id || donation.donorId,
        title: '🎉 Donation Verified! Certificate Ready',
        message: `Your blood donation (${donation.bloodGroup}, ${donation.units} unit(s) at ${donation.hospital}) has been verified by the patient. Certificate ID: ${donation.certificateId} — anchored on blockchain.`,
        type: 'completion',
        relatedId: donation._id,
      });

      // Also notify in the request room so patient's socket updates
      if (donation.requestId) {
        io?.to(donation.requestId.toString()).emit('donation_verified', {
          donationId: donation._id,
          certificateId: donation.certificateId,
          blockchainData,
        });
      }
    } catch (e) {
      console.warn('Notification failed (donation verify):', e.message);
    }

    await logActivity(req.user._id, 'VERIFY_DONATION', `Verified donation ${donation._id} — cert: ${donation.certificateId}`, req.ip);

    const updated = await Donation.findById(donation._id)
      .populate('donorId', 'name bloodGroup email phone')
      .populate('recipientId', 'name email')
      .populate('verifiedBy', 'name email');

    res.json({ success: true, donation: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getDonations = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'donor') filter.donorId = req.user._id;
    if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;

    const donations = await Donation.find(filter)
      .populate('donorId', 'name bloodGroup email')
      .populate('recipientId', 'name email')
      .populate('verifiedBy', 'name email')
      .sort('-date');

    res.json({ success: true, count: donations.length, donations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donorId', 'name bloodGroup email phone')
      .populate('recipientId', 'name email')
      .populate('verifiedBy', 'name email');

    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });
    res.json({ success: true, donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificate = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donorId', 'name bloodGroup')
      .populate('verifiedBy', 'name');

    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });

    if (donation.verificationStatus !== 'verified') {
      return res.status(400).json({ success: false, message: 'Certificate only available for verified donations' });
    }

    // Generate a QR Code representing verification link
    const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/admin/blockchain?verifyType=donation&verifyId=${donation._id}`;
    const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 100 });

    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 40,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${donation.certificateId}.pdf`);
    doc.pipe(res);

    // Outer decorative border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
       .lineWidth(3)
       .stroke('#dc2626');

    // Inner thin border
    doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52)
       .lineWidth(1)
       .stroke('#f87171');

    // Decorative corners
    doc.fillColor('#dc2626');
    doc.rect(26, 26, 20, 20).fill();
    doc.rect(doc.page.width - 46, 26, 20, 20).fill();
    doc.rect(26, doc.page.height - 46, 20, 20).fill();
    doc.rect(doc.page.width - 46, doc.page.height - 46, 20, 20).fill();

    // Certificate Title
    doc.moveDown(1.5);
    doc.fontSize(32)
       .fillColor('#991b1b')
       .text('CERTIFICATE OF BLOOD DONATION', { align: 'center', keepWithNext: true });

    doc.moveDown(0.8);
    doc.fontSize(12)
       .fillColor('#374151')
       .text('PROUDLY PRESENTED TO', { align: 'center' });

    doc.moveDown(0.4);
    doc.fontSize(26)
       .fillColor('#111827')
       .text(donation.donorId.name.toUpperCase(), { align: 'center' });

    // Underline name
    doc.moveDown(0.2);
    doc.rect(150, doc.y, doc.page.width - 300, 2).fill('#dc2626');
    doc.moveDown(0.8);

    // Donation detail message
    doc.fontSize(14)
       .fillColor('#4b5563')
       .text(`for generously donating ${donation.units} unit(s) of ${donation.bloodGroup} blood`, { align: 'center' });

    doc.text(`at ${donation.hospital}`, { align: 'center' });
    doc.text(`on ${new Date(donation.date).toLocaleDateString()}`, { align: 'center' });

    // Verification badge
    doc.moveDown(0.6);
    doc.fontSize(11)
       .fillColor('#15803d')
       .text(`✓ Verified by patient on ${new Date(donation.verifiedAt).toLocaleDateString()}`, { align: 'center' });

    // Blockchain anchoring details (tamper proof verification)
    doc.fontSize(10)
       .fillColor('#6b7280')
       .text(`Certificate ID: ${donation.certificateId}`, 50, doc.page.height - 145);

    const txHash = donation.ledgerTxId || donation.blockchainData?.txId || 'N/A (Simulated)';
    doc.fontSize(9)
       .fillColor('#6b7280')
       .text(`Blockchain Transaction Hash:`, 50, doc.page.height - 125);
    doc.fillColor('#374151')
       .text(`${txHash}`, 50, doc.page.height - 110, { width: 450 });

    // Embed QR Code
    doc.image(qrBuffer, doc.page.width - 150, doc.page.height - 160, { width: 100 });
    
    doc.fontSize(8)
       .fillColor('#6b7280')
       .text('Scan to Verify on Blockchain', doc.page.width - 160, doc.page.height - 55, { width: 120, align: 'center' });

    // Signatures placeholders
    doc.fontSize(11)
       .fillColor('#374151')
       .text('Authorized Signature', 50, doc.page.height - 65);
    doc.rect(50, doc.page.height - 70, 150, 1).fill('#9ca3af');

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
