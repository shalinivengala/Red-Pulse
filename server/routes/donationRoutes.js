import express from 'express';
import {
  createDonation,
  getDonations,
  getDonationById,
  getCertificate,
  verifyDonation,
} from '../controllers/donationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createDonation);
router.get('/', getDonations);
router.get('/:id/certificate', getCertificate);
router.put('/:id/verify', authorize('patient', 'admin'), verifyDonation);
router.get('/:id', getDonationById);

export default router;
