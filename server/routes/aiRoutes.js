import express from 'express';
import { recommendDonors, predictDemand } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/recommend-donors', protect, recommendDonors);
router.get('/predict-demand', protect, predictDemand);

export default router;
