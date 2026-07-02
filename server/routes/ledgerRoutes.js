import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { verifyDonationLedger, verifyRequestLedger } from '../controllers/ledgerController.js';

const router = express.Router();

// Make verification admin-only (tamper-evidence feature)
router.use(protect, authorize('admin'));

router.get('/donations/:id/verify', verifyDonationLedger);
router.get('/requests/:id/verify', verifyRequestLedger);

export default router;

