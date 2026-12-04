import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  altText: { type: String, default: 'Handcrafted item' },
  isPrimary: { type: Boolean, default: false },
});

const productSchema = new mongoose.Schema(
  {
    artisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
      index: 'text',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      index: 'text',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than zero'],
      index: true,
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'Product must have at least one image',
      },
    },
    materials: {
      type: [String],
      default: [],
    },
    region: {
      type: String,
      required: [true, 'Craft region / state of origin is required'],
      trim: true,
      index: true,
    },
    customisable: {
      type: Boolean,
      default: false,
    },
    availability: {
      type: String,
      enum: ['in_stock', 'made_to_order', 'out_of_stock'],
      default: 'in_stock',
    },
    leadTimeDays: {
      type: Number,
      default: 7,
      min: 0,
    },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    moderationFeedback: {
      type: String,
      default: '',
    },
    dimensions: {
      type: String,
      default: '',
    },
    weightGrams: {
      type: Number,
      default: 0,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    enquiriesCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for catalogue filtering: approved products by category & price
productSchema.index({ moderationStatus: 1, category: 1, price: 1 });
productSchema.index({ moderationStatus: 1, createdAt: -1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
