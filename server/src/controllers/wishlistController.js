import Wishlist from '../models/Wishlist.js';

// @desc    Get user's wishlist
// @route   GET /api/v1/wishlist
// @access  Private (Customer)
export const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ customerId: req.user._id }).populate({
      path: 'productIds',
      populate: { path: 'artisanId', select: 'name email avatar' },
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        customerId: req.user._id,
        productIds: [],
      });
    }

    return res.status(200).json({
      success: true,
      wishlist: wishlist.productIds,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/v1/wishlist/:productId
// @access  Private
export const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    let wishlist = await Wishlist.findOne({ customerId: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({
        customerId: req.user._id,
        productIds: [],
      });
    }

    // Check if product is already in wishlist
    if (!wishlist.productIds.some((id) => id.toString() === productId)) {
      wishlist.productIds.push(productId);
      await wishlist.save();
    }

    await wishlist.populate({
      path: 'productIds',
      populate: { path: 'artisanId', select: 'name email avatar' },
    });

    return res.status(200).json({
      success: true,
      message: 'Product added to your wishlist.',
      wishlist: wishlist.productIds,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/v1/wishlist/:productId
// @access  Private
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    let wishlist = await Wishlist.findOne({ customerId: req.user._id });
    if (!wishlist) {
      return res.status(200).json({
        success: true,
        wishlist: [],
      });
    }

    wishlist.productIds = wishlist.productIds.filter(
      (id) => id.toString() !== productId
    );
    await wishlist.save();

    await wishlist.populate({
      path: 'productIds',
      populate: { path: 'artisanId', select: 'name email avatar' },
    });

    return res.status(200).json({
      success: true,
      message: 'Product removed from wishlist.',
      wishlist: wishlist.productIds,
    });
  } catch (error) {
    next(error);
  }
};
