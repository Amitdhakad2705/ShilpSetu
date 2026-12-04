import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    artisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: ['product_enquiry', 'custom_order'],
      default: 'product_enquiry',
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Enquiry message is required'],
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    budget: {
      type: Number,
      min: 0,
      default: null,
    },
    quantity: {
      type: Number,
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
    contactPreference: {
      type: String,
      enum: ['whatsapp', 'phone', 'email'],
      default: 'whatsapp',
    },
    customerPhone: {
      type: String,
      trim: true,
      default: '',
    },
    customRequirements: {
      dimensions: { type: String, default: '' },
      preferredColors: { type: String, default: '' },
      deadlineDate: { type: Date, default: null },
      referenceImageUrl: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['new', 'in_discussion', 'quote_provided', 'accepted', 'declined', 'completed'],
      default: 'new',
      index: true,
    },
    artisanNotes: {
      type: String,
      default: '',
    },
    quote: {
      quotedPrice: { type: Number, min: 0, default: null },
      deliveryDays: { type: Number, min: 1, default: null },
      artisanNote: { type: String, trim: true, default: '' },
      quotedAt: { type: Date, default: null },
      customerDecision: {
        type: String,
        enum: ['pending', 'accepted', 'revision_requested'],
        default: 'pending',
      },
      customerNote: { type: String, trim: true, default: '' },
      respondedAt: { type: Date, default: null },
    },
    statusHistory: [
      {
        status: String,
        updatedAt: { type: Date, default: Date.now },
        comment: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ customerId: 1, createdAt: -1 });
enquirySchema.index({ artisanId: 1, createdAt: -1 });

const Enquiry = mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
