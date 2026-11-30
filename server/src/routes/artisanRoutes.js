import express from 'express';
import {
  getArtisans,
  getArtisanById,
  getMyProfile,
  updateMyProfile,
  becomeArtisan,
} from '../controllers/artisanController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getArtisans);
router.post('/onboard', protect, becomeArtisan);
router.route('/me')
  .get(protect, authorize('artisan', 'admin'), getMyProfile)
  .patch(protect, authorize('artisan', 'admin'), updateMyProfile);
router.get('/:id', getArtisanById);

export default router;
