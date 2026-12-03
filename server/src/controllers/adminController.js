import User from '../models/User.js';
import Product from '../models/Product.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import Enquiry from '../models/Enquiry.js';
import Category from '../models/Category.js';

// @desc    Get complete admin dashboard analytics
// @route   GET /api/v1/admin/dashboard
// @access  Private (Admin)
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalArtisans,
      totalProducts,
      pendingProducts,
      approvedProducts,
      rejectedProducts,
      pendingArtisans,
      approvedArtisans,
      totalEnquiries,
      newEnquiries,
      recentProducts,
      recentEnquiries,
      categoryCounts,
      enquiryStatusCounts,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'artisan' }),
      Product.countDocuments(),
      Product.countDocuments({ moderationStatus: 'pending' }),
      Product.countDocuments({ moderationStatus: 'approved' }),
      Product.countDocuments({ moderationStatus: 'rejected' }),
      ArtisanProfile.countDocuments({ verificationStatus: 'pending' }),
      ArtisanProfile.countDocuments({ verificationStatus: 'approved' }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Product.find().sort({ createdAt: -1 }).limit(5).populate('artisanId', 'name email'),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customerId', 'name')
        .populate('artisanId', 'name')
        .populate('productId', 'title'),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 7 },
      ]),
      Enquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const enquiryBreakdown = enquiryStatusCounts.reduce((acc, item) => {
      if (item._id) acc[item._id] = item.count;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      stats: {
        users: { total: totalUsers, customers: totalCustomers, artisans: totalArtisans },
        products: {
          total: totalProducts,
          pending: pendingProducts,
          approved: approvedProducts,
          rejected: rejectedProducts,
        },
        artisanVerifications: {
          pending: pendingArtisans,
          approved: approvedArtisans,
        },
        enquiries: {
          total: totalEnquiries,
          new: newEnquiries,
        },
      },
      analytics: {
        categoryDistribution: categoryCounts.map((c) => ({
          category: c._id || 'Other Crafts',
          count: c.count,
        })),
        enquiryBreakdown,
      },
      recentActivity: {
        recentProducts,
        recentEnquiries,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with role filtering & pagination
// @route   GET /api/v1/admin/users
// @access  Private (Admin)
export const getUsers = async (req, res, next) => {
  try {
    const { role, status, q, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role && role !== 'All') query.role = role;
    if (status && status !== 'All') query.accountStatus = status;
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user account status (Activate / Suspend)
// @route   PATCH /api/v1/admin/users/:id/status
// @access  Private (Admin)
export const updateUserStatus = async (req, res, next) => {
  try {
    const { accountStatus } = req.body;
    if (!['active', 'suspended', 'pending'].includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account status value.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { accountStatus },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      message: `User status changed to ${accountStatus}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get products pending moderation
// @route   GET /api/v1/admin/products/pending
// @access  Private (Admin)
export const getPendingProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ moderationStatus: 'pending' })
      .populate('artisanId', 'name email phone avatar')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Moderate product (Approve / Reject)
// @route   PATCH /api/v1/admin/products/:id/moderate
// @access  Private (Admin)
export const moderateProduct = async (req, res, next) => {
  try {
    const { status, feedback } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Moderation status must be approved, rejected, or pending.',
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    product.moderationStatus = status;
    if (feedback !== undefined) product.moderationFeedback = feedback;

    await product.save();

    return res.status(200).json({
      success: true,
      message: `Product ${status === 'approved' ? 'approved and published' : 'marked as ' + status}.`,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get artisans pending verification
// @route   GET /api/v1/admin/artisans/pending
// @access  Private (Admin)
export const getPendingArtisans = async (req, res, next) => {
  try {
    const artisans = await ArtisanProfile.find({ verificationStatus: 'pending' })
      .populate('userId', 'name email phone avatar createdAt')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: artisans.length,
      artisans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify or reject an artisan
// @route   PATCH /api/v1/admin/artisans/:id/verify
// @access  Private (Admin)
export const verifyArtisan = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Verification status must be approved, rejected, or pending.',
      });
    }

    const artisan = await ArtisanProfile.findById(req.params.id);
    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan profile not found.' });
    }

    artisan.verificationStatus = status;
    if (rejectionReason !== undefined) artisan.rejectionReason = rejectionReason;

    await artisan.save();

    return res.status(200).json({
      success: true,
      message: `Artisan verification status updated to '${status}'.`,
      artisan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all platform enquiries for monitoring
// @route   GET /api/v1/admin/enquiries
// @access  Private (Admin)
export const getAllEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find()
      .populate('customerId', 'name email phone')
      .populate('artisanId', 'name email phone')
      .populate('productId', 'title price')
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
