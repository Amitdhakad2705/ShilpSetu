import express from 'express';
import { getMe, updateMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/me')
  .get(protect, getMe)
  .patch(protect, updateMe);

export default router;
