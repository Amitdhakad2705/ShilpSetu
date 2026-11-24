import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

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

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated successfully.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};
