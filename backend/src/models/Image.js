// Image model — a product image stored as a binary Buffer in MongoDB.
// Uniquely identified by (productId, index).
import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, index: true },
    index: { type: Number, required: true, default: 0 },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

imageSchema.index({ productId: 1, index: 1 }, { unique: true });

export const Image = mongoose.model('Image', imageSchema);
