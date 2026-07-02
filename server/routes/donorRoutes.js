import express from 'express';
import {
  createDonor,
  getDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  updateAvailability,
  getNearbyDonors,
} from '../controllers/donorController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/nearby', getNearbyDonors);
router.get('/', protect, getDonors);
router.get('/:id', protect, getDonorById);
router.post('/', protect, authorize('donor'), createDonor);
router.put('/availability', protect, authorize('donor'), updateAvailability);
router.put('/me/profile', protect, authorize('donor'), updateDonor);
router.put('/:id', protect, updateDonor);
router.delete('/:id', protect, authorize('admin'), deleteDonor);

export default router;
