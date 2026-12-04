import Product from '../models/Product.js';
import ArtisanProfile from '../models/ArtisanProfile.js';

// @desc    Get all products (public approved catalogue + filters)
// @route   GET /api/v1/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      region,
      minPrice,
      maxPrice,
      customisable,
      availability,
      featured,
      q,
      sort = 'newest',
      page = 1,
      limit = 12,
      artisanId,
    } = req.query;

    const query = {};

    // For public users, strictly show only approved products
    // If the requester is an artisan viewing their own or admin, allow status filter
    if (artisanId) {
      query.artisanId = artisanId;
      // If filtering own artisan products, allow showing all moderation statuses if authenticated owner
      if (!req.user || (req.user.role !== 'admin' && req.user._id.toString() !== artisanId)) {
        query.moderationStatus = 'approved';
      }
    } else {
      query.moderationStatus = 'approved';
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Region filter
    if (region && region !== 'All') {
      query.region = new RegExp(region, 'i');
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Customisable filter
    if (customisable !== undefined && customisable !== '') {
      query.customisable = customisable === 'true';
    }

    // Availability filter
    if (availability && availability !== 'All') {
      query.availability = availability;
    }

    // Featured Spotlight filter
    if (featured === 'true') {
      query.isFeatured = true;
    }

    // Keyword search
    if (q && q.trim()) {
      const searchRegex = new RegExp(q.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { region: searchRegex },
        { materials: searchRegex },
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'price-asc') sortOptions = { price: 1 };
    else if (sort === 'price-desc') sortOptions = { price: -1 };
    else if (sort === 'popular') sortOptions = { viewsCount: -1 };
    else if (sort === 'rating') sortOptions = { averageRating: -1, reviewCount: -1 };
    else if (sort === 'oldest') sortOptions = { createdAt: 1 };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('artisanId', 'name email phone avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details
// @route   GET /api/v1/products/:id
// @access  Public (Approved) / Private (Owner or Admin for pending/rejected)
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'artisanId',
      'name email phone avatar'
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found with the requested ID.',
      });
    }

    // Check visibility authorization for pending or rejected products
    if (product.moderationStatus !== 'approved') {
      const isOwner = req.user && req.user._id.toString() === product.artisanId._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';

      if (!isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'This product is currently under review and not publicly accessible.',
        });
      }
    }

    // Increment view count asynchronously
    Product.findByIdAndUpdate(product._id, { $inc: { viewsCount: 1 } }).exec();

    // Fetch artisan profile for display
    const artisanProfile = await ArtisanProfile.findOne({ userId: product.artisanId._id });

    return res.status(200).json({
      success: true,
      product,
      artisanProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product (Artisan)
// @route   POST /api/v1/products
// @access  Private (Artisan)
export const createProduct = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      price,
      images,
      materials,
      region,
      customisable,
      availability,
      leadTimeDays,
      dimensions,
      weightGrams,
    } = req.body;

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one product image is required.',
      });
    }

    const newProduct = await Product.create({
      artisanId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      price: Number(price),
      images: images.map((img, idx) => ({
        url: typeof img === 'string' ? img : img.url,
        publicId: typeof img === 'object' ? img.publicId || '' : '',
        altText: typeof img === 'object' ? img.altText || title : title,
        isPrimary: idx === 0,
      })),
      materials: Array.isArray(materials)
        ? materials
        : typeof materials === 'string'
        ? materials.split(',').map((m) => m.trim()).filter(Boolean)
        : [],
      region: region || 'India',
      customisable: Boolean(customisable),
      availability: availability || 'in_stock',
      leadTimeDays: Number(leadTimeDays) || 7,
      dimensions: dimensions || '',
      weightGrams: Number(weightGrams) || 0,
      moderationStatus: 'pending', // Always pending upon creation
    });

    return res.status(201).json({
      success: true,
      message: 'Product submitted successfully! It is now pending moderation by the admin.',
      product: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing product (Owner Artisan or Admin)
// @route   PATCH /api/v1/products/:id
// @access  Private
export const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const isOwner = req.user._id.toString() === product.artisanId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only edit your own handcrafted products.',
      });
    }

    // Allowed update fields
    const updates = { ...req.body };

    // If an artisan updates product content, reset to pending moderation
    if (!isAdmin) {
      updates.moderationStatus = 'pending';
      updates.moderationFeedback = '';
    }

    if (updates.materials && typeof updates.materials === 'string') {
      updates.materials = updates.materials.split(',').map((m) => m.trim()).filter(Boolean);
    }

    product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: isAdmin
        ? 'Product updated successfully.'
        : 'Product updated and resubmitted for admin moderation.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product (Owner Artisan or Admin)
// @route   DELETE /api/v1/products/:id
// @access  Private
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const isOwner = req.user._id.toString() === product.artisanId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only delete your own products.',
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
