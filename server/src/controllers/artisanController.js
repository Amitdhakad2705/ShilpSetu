import ArtisanProfile from '../models/ArtisanProfile.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

// @desc    Get all verified artisans
// @route   GET /api/v1/artisans
// @access  Public
export const getArtisans = async (req, res, next) => {
  try {
    const { craft, q, page = 1, limit = 12 } = req.query;
    const query = { verificationStatus: 'approved' };

    if (craft && craft !== 'All') {
      query.craftTypes = craft;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      query.$or = [
        { displayName: regex },
        { bio: regex },
        { 'location.city': regex },
        { 'location.state': regex },
        { craftTypes: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await ArtisanProfile.countDocuments(query);
    const artisans = await ArtisanProfile.find(query)
      .populate('userId', 'name email avatar')
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      count: artisans.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      artisans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single artisan profile by ID with approved products
// @route   GET /api/v1/artisans/:id
// @access  Public
export const getArtisanById = async (req, res, next) => {
  try {
    let profile = await ArtisanProfile.findById(req.params.id).populate(
      'userId',
      'name email avatar phone'
    );

    // Also support querying by userId
    if (!profile) {
      profile = await ArtisanProfile.findOne({ userId: req.params.id }).populate(
        'userId',
        'name email avatar phone'
      );
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Artisan profile not found.',
      });
    }

    // Fetch this artisan's approved products
    const products = await Product.find({
      artisanId: profile.userId._id,
      moderationStatus: 'approved',
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      artisan: profile,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current artisan's own profile & dashboard summary
// @route   GET /api/v1/artisans/me
// @access  Private (Artisan)
export const getMyProfile = async (req, res, next) => {
  try {
    const profile = await ArtisanProfile.findOne({ userId: req.user._id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Artisan profile not found for the logged in user.',
      });
    }

    // Fetch product metrics for this artisan
    const totalProducts = await Product.countDocuments({ artisanId: req.user._id });
    const approvedProducts = await Product.countDocuments({
      artisanId: req.user._id,
      moderationStatus: 'approved',
    });
    const pendingProducts = await Product.countDocuments({
      artisanId: req.user._id,
      moderationStatus: 'pending',
    });
    const rejectedProducts = await Product.countDocuments({
      artisanId: req.user._id,
      moderationStatus: 'rejected',
    });

    return res.status(200).json({
      success: true,
      profile,
      stats: {
        totalProducts,
        approvedProducts,
        pendingProducts,
        rejectedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update artisan's own profile
// @route   PATCH /api/v1/artisans/me
// @access  Private (Artisan)
export const updateMyProfile = async (req, res, next) => {
  try {
    const {
      displayName,
      bio,
      craftTypes,
      location,
      experienceYears,
      profileImage,
      bannerImage,
      awards,
      whatsappNumber,
    } = req.body;

    const updates = {};
    if (displayName) updates.displayName = displayName.trim();
    if (bio) updates.bio = bio.trim();
    if (craftTypes) updates.craftTypes = Array.isArray(craftTypes) ? craftTypes : [craftTypes];
    if (location) updates.location = location;
    if (experienceYears !== undefined) updates.experienceYears = Number(experienceYears);
    if (profileImage) {
      updates.profileImage =
        typeof profileImage === 'string'
          ? { url: profileImage, publicId: '' }
          : profileImage;
    }
    if (bannerImage) updates.bannerImage = bannerImage;
    if (awards) updates.awards = Array.isArray(awards) ? awards : [awards];
    if (whatsappNumber !== undefined) updates.whatsappNumber = whatsappNumber.trim();

    const profile = await ArtisanProfile.findOneAndUpdate(
      { userId: req.user._id },
      updates,
      { new: true, runValidators: true, upsert: true }
    );

    if (updates.profileImage?.url !== undefined) {
      await User.findByIdAndUpdate(req.user._id, { avatar: updates.profileImage.url });
    }

    return res.status(200).json({
      success: true,
      message: 'Artisan profile updated successfully.',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upgrade existing authenticated customer to an Artisan
// @route   POST /api/v1/artisans/onboard
// @access  Private (Authenticated User)
export const becomeArtisan = async (req, res, next) => {
  try {
    const { displayName, craftTypes, city, state, experienceYears, bio, phone } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    user.role = 'artisan';
    if (phone) user.phone = phone.trim();
    await user.save({ validateBeforeSave: false });

    let profile = await ArtisanProfile.findOne({ userId: user._id });
    if (!profile) {
      profile = await ArtisanProfile.create({
        userId: user._id,
        displayName: displayName?.trim() || user.name,
        bio: bio?.trim() || 'Traditional master craftsman preserving Indian heritage crafts.',
        craftTypes: craftTypes && craftTypes.length > 0 ? craftTypes : ['Handicrafts'],
        location: {
          city: city?.trim() || 'Jaipur',
          state: state?.trim() || 'Rajasthan',
        },
        experienceYears: Number(experienceYears) || 3,
        verificationStatus: 'pending',
      });
    } else {
      if (displayName) profile.displayName = displayName.trim();
      if (craftTypes) profile.craftTypes = craftTypes;
      if (city || state) {
        profile.location = {
          city: city || profile.location.city,
          state: state || profile.location.state,
        };
      }
      if (experienceYears) profile.experienceYears = Number(experienceYears);
      if (bio) profile.bio = bio.trim();
      await profile.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Congratulations! Your account has been upgraded to an Artisan Studio.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountStatus: user.accountStatus,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};
