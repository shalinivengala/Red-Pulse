import express from 'express';
import { searchDonors } from '../controllers/searchController.js';

const router = express.Router();
router.get('/', searchDonors);

export default router;
