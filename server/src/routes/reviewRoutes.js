import express from 'express';
import {
  getProductReviews,
  getArtisanReviews,
  upsertProductReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.get('/artisan/:artisanId', getArtisanReviews);
router.post('/', protect, upsertProductReview);

export default router;
