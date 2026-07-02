import express from 'express';
import {
  getDashboardStats,
  getAnalytics,
  getUsers,
  verifyUser,
  toggleUserActive,
  getActivityLogs,
  exportReport,
  deleteFakeRequest,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.put('/users/:id/verify', verifyUser);
router.put('/users/:id/toggle', toggleUserActive);
router.get('/activity-logs', getActivityLogs);
router.get('/export-report', exportReport);
router.delete('/requests/:id', deleteFakeRequest);

export default router;
