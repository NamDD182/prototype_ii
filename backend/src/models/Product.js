import mongoose from 'mongoose';

const SIZES = ['XS', 'S', 'M', 'L'];

const productSchema = new mongoose.Schema(
  {
    slug:        { type: String, required: true, unique: true },
    name:        { type: String, required: true },
    price:       { type: Number, required: true },
    category:    { type: String, required: true },
    desc:        { type: String, default: '' },
    details:     { type: [String], default: [] },

    // Stock per size — e.g. { XS: 3, S: 10, M: 0, L: 5, XL: 2 }
    // 0 = that size is sold out
    stock: {
      type: Map,
      of: Number,
      default: () => Object.fromEntries(SIZES.map((s) => [s, 10])),
    },

    // Scheduled release — product is public only after this time
    scheduledAt: { type: Date, default: null },

    // Manually published (overrides scheduledAt if set to false)
    isPublished: { type: Boolean, default: true },

    // Size chart — { cols: ['SIZE','CHEST',...], rows: [['XS','100',...], ...] }
    sizeChart: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

// Virtual: is this product visible to public right now?
productSchema.virtual('isVisible').get(function () {
  if (!this.isPublished) return false;
  if (this.scheduledAt && this.scheduledAt > new Date()) return false;
  return true;
});

// Virtual: sizes with 0 stock
productSchema.virtual('soldOutSizes').get(function () {
  const out = [];
  for (const [size, qty] of this.stock) {
    if (qty <= 0) out.push(size);
  }
  return out;
});

// Virtual: fully sold out
productSchema.virtual('soldOut').get(function () {
  for (const qty of this.stock.values()) {
    if (qty > 0) return false;
  }
  return true;
});

export const Product = mongoose.model('Product', productSchema);
