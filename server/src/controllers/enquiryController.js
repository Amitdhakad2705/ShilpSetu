import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { createNotification } from './notificationController.js';

// @desc    Submit an enquiry (Customer)
// @route   POST /api/v1/enquiries
// @access  Private (Customer or any authenticated user)
export const createEnquiry = async (req, res, next) => {
  try {
    const {
      artisanId,
      productId,
      type = 'product_enquiry',
      message,
      budget,
      quantity = 1,
      contactPreference = 'whatsapp',
      customerPhone,
      customRequirements,
    } = req.body;

    if (!artisanId) {
      return res.status(400).json({
        success: false,
        message: 'Artisan ID is required to route your enquiry.',
      });
    }

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message describing your enquiry.',
      });
    }

    // Verify artisan exists
    const artisanUser = await User.findById(artisanId);
    if (!artisanUser) {
      return res.status(404).json({
        success: false,
        message: 'The requested artisan does not exist.',
      });
    }

    // If productId provided, verify product
    if (productId) {
      const product = await Product.findById(productId);
      if (product) {
        Product.findByIdAndUpdate(productId, { $inc: { enquiriesCount: 1 } }).exec();
      }
    }

    const enquiry = await Enquiry.create({
      customerId: req.user._id,
      artisanId,
      productId: productId || null,
      type,
      message: message.trim(),
      budget: budget ? Number(budget) : null,
      quantity: Number(quantity) || 1,
      contactPreference,
      customerPhone: customerPhone || req.user.phone || '',
      customRequirements: customRequirements || {},
      status: 'new',
      statusHistory: [
        {
          status: 'new',
          updatedAt: new Date(),
          comment: 'Enquiry submitted by customer.',
        },
      ],
    });

    await createNotification({
      userId: artisanId,
      title: 'New Craft Enquiry Received',
      message: `${req.user.name} sent a ${type === 'custom_order' ? 'custom commission' : 'craft'} enquiry.`,
      type: 'enquiry',
      link: '/artisan/enquiries',
    });

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully! The artisan will review your request.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current customer's enquiries
// @route   GET /api/v1/enquiries/mine
// @access  Private (Customer)
export const getMyEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ customerId: req.user._id })
      .populate('artisanId', 'name email phone avatar')
      .populate('productId', 'title price images category')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enquiries received by artisan
// @route   GET /api/v1/enquiries/received
// @access  Private (Artisan)
export const getReceivedEnquiries = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { artisanId: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    const enquiries = await Enquiry.find(query)
      .populate('customerId', 'name email phone avatar')
      .populate('productId', 'title price images category')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update enquiry status (Artisan or Admin)
// @route   PATCH /api/v1/enquiries/:id/status
// @access  Private (Artisan / Admin)
export const updateEnquiryStatus = async (req, res, next) => {
  try {
    const { status, artisanNotes, comment } = req.body;

    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    const isArtisan = req.user._id.toString() === enquiry.artisanId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isArtisan && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only update enquiries addressed to your workshop.',
      });
    }

    if (status) enquiry.status = status;
    if (artisanNotes !== undefined) enquiry.artisanNotes = artisanNotes;

    enquiry.statusHistory.push({
      status: status || enquiry.status,
      updatedAt: new Date(),
      comment: comment || `Status updated to ${status} by ${req.user.name}`,
    });

    await enquiry.save();

    await createNotification({
      userId: enquiry.customerId,
      title: 'Enquiry Status Updated',
      message: `Your enquiry status changed to "${enquiry.status.replace('_', ' ')}".`,
      type: 'enquiry',
      link: '/customer/enquiries',
    });

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated successfully.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Artisan sends an official price & delivery quote on an enquiry
// @route   PATCH /api/v1/enquiries/:id/quote
// @access  Private (Artisan / Admin)
export const sendEnquiryQuote = async (req, res, next) => {
  try {
    const { quotedPrice, deliveryDays, artisanNote = '' } = req.body;

    if (!quotedPrice || Number(quotedPrice) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid quoted price greater than zero.',
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    const isArtisan = req.user._id.toString() === enquiry.artisanId.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isArtisan && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Only the assigned artisan or admin can send a quote.',
      });
    }

    const priceNum = Number(quotedPrice);
    const daysNum = deliveryDays ? Number(deliveryDays) : 7;

    enquiry.quote = {
      quotedPrice: priceNum,
      deliveryDays: daysNum,
      artisanNote: artisanNote.trim(),
      quotedAt: new Date(),
      customerDecision: 'pending',
      customerNote: '',
      respondedAt: null,
    };
    enquiry.status = 'quote_provided';
    if (artisanNote.trim()) {
      enquiry.artisanNotes = artisanNote.trim();
    }
    enquiry.statusHistory.push({
      status: 'quote_provided',
      updatedAt: new Date(),
      comment: `Official quote of ₹${priceNum.toLocaleString('en-IN')} (${daysNum} days) sent by ${req.user.name}.`,
    });

    await enquiry.save();

    await createNotification({
      userId: enquiry.customerId,
      title: 'Official Craft Quote Received',
      message: `${req.user.name} quoted ₹${priceNum.toLocaleString('en-IN')} with ${daysNum} days delivery.`,
      type: 'quote',
      link: '/customer/enquiries',
    });

    return res.status(200).json({
      success: true,
      message: 'Official quote sent to customer!',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Customer accepts quote or requests revision
// @route   PATCH /api/v1/enquiries/:id/quote-response
// @access  Private (Customer owner)
export const respondToQuote = async (req, res, next) => {
  try {
    const { decision, customerNote = '' } = req.body;
    if (!['accepted', 'revision_requested'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Decision must be either accepted or revision_requested.',
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    if (enquiry.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only respond to quotes on your own enquiries.',
      });
    }

    if (!enquiry.quote || !enquiry.quote.quotedPrice) {
      return res.status(400).json({
        success: false,
        message: 'No official quote has been issued for this enquiry yet.',
      });
    }

    enquiry.quote.customerDecision = decision;
    enquiry.quote.customerNote = customerNote.trim();
    enquiry.quote.respondedAt = new Date();
    enquiry.status = decision === 'accepted' ? 'accepted' : 'in_discussion';

    enquiry.statusHistory.push({
      status: enquiry.status,
      updatedAt: new Date(),
      comment:
        decision === 'accepted'
          ? `Customer accepted quote of ₹${Number(enquiry.quote.quotedPrice).toLocaleString('en-IN')}.`
          : `Customer requested revision: ${customerNote.trim() || 'Price/timeline review requested.'}`,
    });

    await enquiry.save();

    await createNotification({
      userId: enquiry.artisanId,
      title: decision === 'accepted' ? 'Quote Accepted by Customer!' : 'Quote Revision Requested',
      message:
        decision === 'accepted'
          ? `${req.user.name} accepted your ₹${Number(enquiry.quote.quotedPrice).toLocaleString('en-IN')} quote.`
          : `${req.user.name} asked for a revision: ${customerNote.trim() || 'Please check My Enquiries.'}`,
      type: 'quote',
      link: '/artisan/enquiries',
    });

    return res.status(200).json({
      success: true,
      message:
        decision === 'accepted'
          ? 'Quote accepted! Artisan studio has been notified.'
          : 'Revision request sent to artisan.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};
