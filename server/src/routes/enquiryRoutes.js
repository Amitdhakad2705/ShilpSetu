import express from 'express';
import {
  createEnquiry,
  getMyEnquiries,
  getReceivedEnquiries,
  updateEnquiryStatus,
} from '../controllers/enquiryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All enquiry routes require authentication

router.post('/', createEnquiry);
router.get('/mine', getMyEnquiries);
router.get('/received', authorize('artisan', 'admin'), getReceivedEnquiries);
router.patch('/:id/status', authorize('artisan', 'admin'), updateEnquiryStatus);

export default router;
