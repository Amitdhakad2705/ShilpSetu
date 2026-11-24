import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(optionalAuth, getProducts)
  .post(protect, authorize('artisan', 'admin'), createProduct);

router.route('/:id')
  .get(optionalAuth, getProductById)
  .patch(protect, authorize('artisan', 'admin'), updateProduct)
  .delete(protect, authorize('artisan', 'admin'), deleteProduct);

export default router;
