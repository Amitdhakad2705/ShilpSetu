import User from '../models/User.js';
import Product from '../models/Product.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import Enquiry from '../models/Enquiry.js';
import Category from '../models/Category.js';
import ContactMessage from '../models/ContactMessage.js';
import { createNotification } from './notificationController.js';

// @desc    Get complete admin dashboard analytics
// @route   GET /api/v1/admin/dashboard
// @access  Private (Admin)
export const getDashboardStats = async (req, res, next) => {
  try {
    const { range = 'all' } = req.query;
    let dateFilter = {};
    if (range === 'today') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      dateFilter = { createdAt: { $gte: startOfDay } };
    } else if (range === '7d') {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = { createdAt: { $gte: sevenDaysAgo } };
    }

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
      User.countDocuments(dateFilter),
      User.countDocuments({ role: 'customer', ...dateFilter }),
      User.countDocuments({ role: 'artisan', ...dateFilter }),
      Product.countDocuments(dateFilter),
      Product.countDocuments({ moderationStatus: 'pending', ...dateFilter }),
      Product.countDocuments({ moderationStatus: 'approved', ...dateFilter }),
      Product.countDocuments({ moderationStatus: 'rejected', ...dateFilter }),
      ArtisanProfile.countDocuments({ verificationStatus: 'pending', ...dateFilter }),
      ArtisanProfile.countDocuments({ verificationStatus: 'approved', ...dateFilter }),
      Enquiry.countDocuments(dateFilter),
      Enquiry.countDocuments({ status: 'new', ...dateFilter }),
      Product.find(dateFilter).sort({ createdAt: -1 }).limit(8).populate('artisanId', 'name email'),
      Enquiry.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('customerId', 'name')
        .populate('artisanId', 'name')
        .populate('productId', 'title'),
      Product.aggregate([
        ...(Object.keys(dateFilter).length ? [{ $match: dateFilter }] : []),
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 7 },
      ]),
      Enquiry.aggregate([
        ...(Object.keys(dateFilter).length ? [{ $match: dateFilter }] : []),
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

    await createNotification({
      userId: product.artisanId,
      title: `Craft Listing ${status === 'approved' ? 'Approved!' : status === 'rejected' ? 'Needs Revision' : 'Updated'}`,
      message:
        status === 'approved'
          ? `"${product.title}" is now live on the ShilpSetu marketplace.`
          : `"${product.title}" status updated to ${status}${feedback ? `: ${feedback}` : '.'}`,
      type: 'moderation',
      link: '/artisan/products',
    });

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

    await createNotification({
      userId: artisan.userId,
      title: `Artisan Studio Verification ${status === 'approved' ? 'Approved!' : 'Updated'}`,
      message:
        status === 'approved'
          ? `Congratulations! "${artisan.displayName}" now has a Verified Master Artisan badge.`
          : `Studio verification status updated to ${status}${rejectionReason ? `: ${rejectionReason}` : '.'}`,
      type: 'verification',
      link: '/artisan/dashboard',
    });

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

// @desc    Get single user activity (profile, artisan studio, products, enquiries)
// @route   GET /api/v1/admin/users/:id/activity
// @access  Private (Admin)
export const getUserActivity = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const [artisanProfile, products, enquiriesSent, enquiriesReceived] = await Promise.all([
      ArtisanProfile.findOne({ userId: user._id }),
      Product.find({ artisanId: user._id }).sort({ createdAt: -1 }).limit(10),
      Enquiry.find({ customerId: user._id })
        .populate('artisanId', 'name')
        .populate('productId', 'title')
        .sort({ createdAt: -1 })
        .limit(10),
      Enquiry.find({ artisanId: user._id })
        .populate('customerId', 'name')
        .populate('productId', 'title')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    return res.status(200).json({
      success: true,
      user,
      artisanProfile,
      products,
      enquiriesSent,
      enquiriesReceived,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (customer <-> artisan)
// @route   PATCH /api/v1/admin/users/:id/role
// @access  Private (Admin)
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'artisan'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be customer or artisan.',
      });
    }

    if (req.user._id.toString() === req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot modify your own administrator role.',
      });
    }

    const target = await User.findById(req.params.id).select('-passwordHash');
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (target.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator roles cannot be modified here.',
      });
    }

    target.role = role;
    await target.save({ validateBeforeSave: false });

    if (role === 'artisan') {
      const existingProfile = await ArtisanProfile.findOne({ userId: target._id });
      if (!existingProfile) {
        await ArtisanProfile.create({
          userId: target._id,
          displayName: target.name,
          bio: 'Traditional Indian artisan onboarded via ShilpSetu.',
          craftTypes: ['Handicrafts'],
          location: { city: 'Jaipur', state: 'Rajasthan' },
          experienceYears: 5,
          verificationStatus: 'approved',
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `User role updated to ${role}.`,
      user: target,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user and associated studio/products/enquiries
// @route   DELETE /api/v1/admin/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator accounts cannot be deleted.',
      });
    }

    await Promise.all([
      ArtisanProfile.deleteOne({ userId: user._id }),
      Product.deleteMany({ artisanId: user._id }),
      Enquiry.deleteMany({ $or: [{ customerId: user._id }, { artisanId: user._id }] }),
      User.findByIdAndDelete(user._id),
    ]);

    return res.status(200).json({
      success: true,
      message: `User '${user.name}' and associated records deleted.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products by moderation status for Admin
// @route   GET /api/v1/admin/products
// @access  Private (Admin)
export const getAdminProducts = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.moderationStatus = status;
    }

    const products = await Product.find(query)
      .populate('artisanId', 'name email phone avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all artisan profiles by verification status for Admin
// @route   GET /api/v1/admin/artisans
// @access  Private (Admin)
export const getAllArtisans = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.verificationStatus = status;
    }

    const artisans = await ArtisanProfile.find(query)
      .populate('userId', 'name email phone avatar accountStatus createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: artisans.length,
      artisans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an enquiry from platform monitoring
// @route   DELETE /api/v1/admin/enquiries/:id
// @access  Private (Admin)
export const deleteAdminEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle featured Hero Spotlight status on an approved product
// @route   PATCH /api/v1/admin/products/:id/feature
// @access  Private (Admin)
export const toggleProductFeatured = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const nextFeatured =
      req.body.isFeatured !== undefined ? Boolean(req.body.isFeatured) : !product.isFeatured;
    product.isFeatured = nextFeatured;
    await product.save();

    await createNotification({
      userId: product.artisanId,
      title: `Craft Listing ${status === 'approved' ? 'Approved!' : status === 'rejected' ? 'Needs Revision' : 'Updated'}`,
      message:
        status === 'approved'
          ? `"${product.title}" is now live on the ShilpSetu marketplace.`
          : `"${product.title}" status updated to ${status}${feedback ? `: ${feedback}` : '.'}`,
      type: 'moderation',
      link: '/artisan/products',
    });

    return res.status(200).json({
      success: true,
      message: nextFeatured
        ? 'Craft featured on Home Spotlight!'
        : 'Craft removed from Home Spotlight.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all craft categories (Admin)
// @route   GET /api/v1/admin/categories
// @access  Private (Admin)
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a craft category
// @route   POST /api/v1/admin/categories
// @access  Private (Admin)
export const createCategory = async (req, res, next) => {
  try {
    const { name, description, originState = '', giTagProtected = false, image = '' } = req.body;
    if (!name || !name.trim() || !description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name and description are required.',
      });
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      originState: originState.trim(),
      giTagProtected: Boolean(giTagProtected),
      image: image.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a craft category (name, origin, GI-Tag, active status)
// @route   PATCH /api/v1/admin/categories/:id
// @access  Private (Admin)
export const updateCategory = async (req, res, next) => {
  try {
    const { name, description, originState, giTagProtected, isActive, image } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    if (description !== undefined) category.description = description.trim();
    if (originState !== undefined) category.originState = originState.trim();
    if (giTagProtected !== undefined) category.giTagProtected = Boolean(giTagProtected);
    if (isActive !== undefined) category.isActive = Boolean(isActive);
    if (image !== undefined) category.image = image.trim();

    await category.save();

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a craft category
// @route   DELETE /api/v1/admin/categories/:id
// @access  Private (Admin)
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all contact/support inbox messages
// @route   GET /api/v1/admin/messages
// @access  Private (Admin)
export const getContactMessages = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const messages = await ContactMessage.find(query).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update support message status or admin note
// @route   PATCH /api/v1/admin/messages/:id
// @access  Private (Admin)
export const updateContactMessage = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    if (status && ['open', 'in_progress', 'resolved'].includes(status)) {
      msg.status = status;
      msg.resolvedAt = status === 'resolved' ? new Date() : null;
    }
    if (adminNote !== undefined) {
      msg.adminNote = String(adminNote).trim();
    }

    await msg.save();

    return res.status(200).json({
      success: true,
      message: 'Support message updated.',
      contactMessage: msg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a support message
// @route   DELETE /api/v1/admin/messages/:id
// @access  Private (Admin)
export const deleteContactMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Support message deleted.',
    });
  } catch (error) {
    next(error);
  }
};
