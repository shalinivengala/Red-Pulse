import express from 'express';
import {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  acceptRequest,
  rejectRequest,
  getRecommendedDonors,
} from '../controllers/requestController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('patient', 'hospital', 'admin'), createRequest);
router.get('/', getRequests);
router.get('/:id/recommendations', getRecommendedDonors);
router.get('/:id', getRequestById);
router.put('/:id', updateRequest);
router.put('/:id/accept', authorize('donor'), acceptRequest);
router.put('/:id/reject', authorize('donor'), rejectRequest);
router.delete('/:id', deleteRequest);

export default router;
