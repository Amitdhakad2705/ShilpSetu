import express from 'express';
import {
  getDashboardStats,
  getUsers,
  getUserActivity,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getPendingProducts,
  getAdminProducts,
  moderateProduct,
  toggleProductFeatured,
  getPendingArtisans,
  getAllArtisans,
  verifyArtisan,
  getAllEnquiries,
  deleteAdminEnquiry,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Strict guard: Admin only for all admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id/activity', getUserActivity);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/products', getAdminProducts);
router.get('/products/pending', getPendingProducts);
router.patch('/products/:id/moderate', moderateProduct);
router.patch('/products/:id/feature', toggleProductFeatured);
router.get('/artisans', getAllArtisans);
router.get('/artisans/pending', getPendingArtisans);
router.patch('/artisans/:id/verify', verifyArtisan);
router.get('/enquiries', getAllEnquiries);
router.delete('/enquiries/:id', deleteAdminEnquiry);
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/messages', getContactMessages);
router.patch('/messages/:id', updateContactMessage);
router.delete('/messages/:id', deleteContactMessage);

export default router;
