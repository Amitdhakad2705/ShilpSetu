import express from 'express';
import {
  createEnquiry,
  getMyEnquiries,
  getReceivedEnquiries,
  updateEnquiryStatus,
  sendEnquiryQuote,
  respondToQuote,
} from '../controllers/enquiryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All enquiry routes require authentication

router.post('/', createEnquiry);
router.get('/mine', getMyEnquiries);
router.get('/received', authorize('artisan', 'admin'), getReceivedEnquiries);
router.patch('/:id/status', authorize('artisan', 'admin'), updateEnquiryStatus);
router.patch('/:id/quote', authorize('artisan', 'admin'), sendEnquiryQuote);
router.patch('/:id/quote-response', respondToQuote);

export default router;
