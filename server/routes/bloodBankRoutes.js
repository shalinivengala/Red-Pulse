import express from 'express';
import {
  createBloodBank,
  getBloodBanks,
  getMyBloodBank,
  updateBloodBank,
  deleteBloodBank,
  updateStock,
} from '../controllers/bloodBankController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBloodBanks);
router.use(protect);
router.get('/my', authorize('bloodbank'), getMyBloodBank);
router.post('/', authorize('admin'), createBloodBank);
router.put('/stock', authorize('bloodbank'), updateStock);
router.put('/:id', authorize('bloodbank', 'admin'), updateBloodBank);
router.delete('/:id', authorize('admin'), deleteBloodBank);

export default router;
