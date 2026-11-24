import express from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getPendingProducts,
  moderateProduct,
  getPendingArtisans,
  verifyArtisan,
  getAllEnquiries,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Strict guard: Admin only for all admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/products/pending', getPendingProducts);
router.patch('/products/:id/moderate', moderateProduct);
router.get('/artisans/pending', getPendingArtisans);
router.patch('/artisans/:id/verify', verifyArtisan);
router.get('/enquiries', getAllEnquiries);

export default router;
