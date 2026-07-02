import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodBank from '../models/BloodBank.js';
import { generateToken, hashToken } from '../utils/tokenUtils.js';
import {
  sendEmail,
  verificationEmailHTML,
  resetPasswordEmailHTML,
} from '../utils/emailService.js';
import { logActivity } from '../services/activityService.js';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { computeCanonicalEventHash, anchorHash } from '../services/blockchainLedgerService.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      city: user.city,
      bloodGroup: user.bloodGroup,
      availability: user.availability,
      verified: user.verified,
      emailVerified: user.emailVerified,
      latitude: user.latitude,
      longitude: user.longitude,
    },
  });
};

export const register = async (req, res) => {
  try {
    const {
      name, email, password, role, phone, city, bloodGroup, latitude, longitude,
      age, gender, hospitalName, organizationName,
      surgeryLast6Months, infectiousDiseases, onMedication, recentTransfusion,
      weight, hemoglobinLevel, lastDonationDate
    } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const verificationToken = generateToken();
    const user = await User.create({
      name,
      email,
      password,
      role,
      phone,
      city: city || '',
      bloodGroup: bloodGroup || '',
      latitude,
      longitude,
      hospitalName: hospitalName || '',
      organizationName: organizationName || '',
      emailVerificationToken: hashToken(verificationToken),
      emailVerificationExpire: Date.now() + 24 * 60 * 60 * 1000,
    });

    if (role === 'donor') {
      const qrCode = await QRCode.toDataURL(`DONOR:${user._id}`);
      const donor = await Donor.create({
        userId: user._id,
        age: age || 25,
        gender: gender || 'other',
        lastDonationDate: lastDonationDate || null,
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
        const timestamp = Date.now();
        const ledgerEvent = {
          eventType: 'DONOR_REGISTERED',
          recordType: 'Donor',
          recordId: donor._id,
          actorId: user._id,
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
        console.warn('Ledger anchoring failed for donor registration:', blockchainErr.message);
      }
    }

    if (role === 'bloodbank') {
      const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
      await BloodBank.create({
        userId: user._id,
        name: organizationName || name,
        location: city || '',
        latitude,
        longitude,
        phone,
        inventory: groups.map((bg) => ({ bloodGroup: bg, unitsAvailable: 0 })),
      });
    }

    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
    const emailResult = await sendEmail({
      to: email,
      subject: 'Verify Your Email - Blood Donation Finder',
      html: verificationEmailHTML(name, verifyUrl),
    });

    if (!emailResult.success) {
      console.warn(`[Email Warning] Verification email not sent for ${email}: ${emailResult.error}`);
    }

    await logActivity(user._id, 'REGISTER', `New ${role} registered`, req.ip);

    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated' });
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      return res.status(200).json({
        success: true,
        requires2FA: true,
        email: user.email,
        message: 'Please verify with 2FA token or backup code',
      });
    }

    await logActivity(user._id, 'LOGIN', 'User logged in', req.ip);
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = { ...user.toObject() };
    delete profile.password;

    if (user.role === 'donor') {
      profile.donorProfile = await Donor.findOne({ userId: user._id });
    }
    if (user.role === 'bloodbank') {
      profile.bloodBank = await BloodBank.findOne({ userId: user._id });
    }

    res.json({ success: true, user: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'city', 'latitude', 'longitude', 'bloodGroup', 'availability', 'hospitalName', 'organizationName'];
    const updates = {};
    allowed.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.json({ success: true, message: 'If email exists, reset link sent' });
    }

    const resetToken = generateToken();
    user.resetPasswordToken = hashToken(resetToken);
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Password Reset - Blood Donation Finder',
      html: resetPasswordEmailHTML(user.name, resetUrl),
    });

    res.json({ success: true, message: 'If email exists, reset link sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      resetPasswordToken: hashToken(req.params.token),
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      emailVerificationToken: hashToken(req.params.token),
      emailVerificationExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification link' });
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2FA Setup - Generate QR Code
export const setup2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.twoFactorEnabled) {
      return res.status(400).json({ success: false, message: '2FA is already enabled. Disable it first.' });
    }

    const secret = speakeasy.generateSecret({
      name: `Blood Donation Finder (${user.email})`,
      issuer: 'Blood Donation Finder',
      length: 32,
    });

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    // Generate backup codes
    const backupCodes = Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );

    res.json({
      success: true,
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes,
      message: 'Scan the QR code with an authenticator app (Google Authenticator, Authy, etc.)',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2FA Verify - Confirm token and enable 2FA
export const verify2FA = async (req, res) => {
  try {
    const { token, secret, backupCodes } = req.body;
    if (!token || !secret) {
      return res.status(400).json({ success: false, message: 'Token and secret are required' });
    }

    const isValid = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid token. Please try again.' });
    }

    const user = await User.findById(req.user._id);
    user.twoFactorEnabled = true;
    user.twoFactorSecret = secret;
    user.backupCodes = backupCodes || [];
    await user.save();

    await logActivity(user._id, '2FA_ENABLED', '2FA enabled', req.ip);

    res.json({
      success: true,
      message: '2FA enabled successfully. Save your backup codes in a safe place.',
      backupCodes: user.backupCodes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2FA Disable
export const disable2FA = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = '';
    user.backupCodes = [];
    await user.save();

    await logActivity(user._id, '2FA_DISABLED', '2FA disabled', req.ip);

    res.json({ success: true, message: '2FA has been disabled' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify Login with 2FA Token
export const verifyLoginWith2FA = async (req, res) => {
  try {
    const { email, token, backupCode } = req.body;
    if (!email || (!token && !backupCode)) {
      return res.status(400).json({ success: false, message: 'Email and token or backup code are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.twoFactorEnabled) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    let isValid = false;

    if (token) {
      isValid = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token,
        window: 2,
      });
    } else if (backupCode) {
      const codeIndex = user.backupCodes.indexOf(backupCode);
      if (codeIndex !== -1) {
        user.backupCodes.splice(codeIndex, 1);
        await user.save();
        isValid = true;
      }
    }

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid 2FA token or backup code' });
    }

    await logActivity(user._id, 'LOGIN_2FA', 'User logged in with 2FA', req.ip);
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
