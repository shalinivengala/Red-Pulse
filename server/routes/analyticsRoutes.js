import express from 'express';
import {
  getRegionalAnalyticsData,
  getLocationStats,
  getBloodDemandSupplyAnalysis,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/regional', getRegionalAnalyticsData);
router.get('/location-stats', getLocationStats);
router.get('/demand-supply', getBloodDemandSupplyAnalysis);

export default router;
