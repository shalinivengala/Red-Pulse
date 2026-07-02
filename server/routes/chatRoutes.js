import express from 'express';
import { sendMessage, getMessages, markMessagesRead } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', sendMessage);
router.get('/:userId', getMessages);
router.put('/:userId/read', markMessagesRead);

export default router;
