import Review from '../models/Review.js';
import Product from '../models/Product.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import Enquiry from '../models/Enquiry.js';
import { createNotification } from './notificationController.js';

const recalcRatings = async (productId, artisanId) => {
  const [prodAgg, artisanAgg] = await Promise.all([
    Review.aggregate([
      { $match: { productId } },
      { $group: { _id: '$productId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
    Review.aggregate([
      { $match: { artisanId } },
      { $group: { _id: '$artisanId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);

  const prodStats = prodAgg[0] || { avg: 0, count: 0 };
  const artStats = artisanAgg[0] || { avg: 0, count: 0 };

  await Promise.all([
    Product.findByIdAndUpdate(productId, {
      averageRating: Number(prodStats.avg.toFixed(1)),
      reviewCount: prodStats.count,
    }),
    ArtisanProfile.findOneAndUpdate(
      { userId: artisanId },
      {
        averageRating: Number(artStats.avg.toFixed(1)),
        reviewCount: artStats.count,
      }
    ),
  ]);
};

// @desc    Get reviews for a product
// @route   GET /api/v1/reviews/product/:productId
// @access  Public
export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .populate('customerId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for an artisan (by userId or ArtisanProfile._id)
// @route   GET /api/v1/reviews/artisan/:artisanId
// @access  Public
export const getArtisanReviews = async (req, res, next) => {
  try {
    let targetUserId = req.params.artisanId;
    const profile = await ArtisanProfile.findById(req.params.artisanId).select('userId');
    if (profile?.userId) {
      targetUserId = profile.userId;
    }

    const reviews = await Review.find({ artisanId: targetUserId })
      .populate('customerId', 'name avatar')
      .populate('productId', 'title')
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit or update a craft review
// @route   POST /api/v1/reviews
// @access  Private
export const upsertProductReview = async (req, res, next) => {
  try {
    const { productId, rating, title = '', comment } = req.body;

    if (!productId || !rating || !comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Product ID, star rating, and review comment are required.',
      });
    }

    const numRating = Number(rating);
    if (Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.artisanId.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Artisans cannot review their own craft listing.',
      });
    }

    // Mark as Verified Buyer if customer has an accepted or completed enquiry with this artisan/product
    const verifiedEnquiry = await Enquiry.findOne({
      customerId: req.user._id,
      artisanId: product.artisanId,
      status: { $in: ['accepted', 'completed'] },
    }).select('_id');

    const review = await Review.findOneAndUpdate(
      { productId: product._id, customerId: req.user._id },
      {
        artisanId: product.artisanId,
        rating: numRating,
        title: title.trim(),
        comment: comment.trim(),
        isVerifiedBuyer: Boolean(verifiedEnquiry),
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    await recalcRatings(product._id, product.artisanId);

    const populated = await Review.findById(review._id).populate('customerId', 'name avatar');

    await createNotification({
      userId: product.artisanId,
      title: 'New Craft Review Received',
      message: `${req.user.name} rated "${product.title}" ${numRating}/5 stars.`,
      type: 'review',
      link: `/products/${product._id}`,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been published.',
      review: populated,
    });
  } catch (error) {
    next(error);
  }
};
