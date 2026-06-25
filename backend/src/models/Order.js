import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name:      { type: String, required: true },
  size:      { type: String, required: true },
  qty:       { type: Number, required: true },
  price:     { type: Number, required: true }, // USD
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    // Customer info
    name:    { type: String, required: true },
    email:   { type: String, default: '' },
    phone:   { type: String, default: '' },
    address: { type: String, default: '' },

    // Items
    items:   { type: [orderItemSchema], required: true },

    // Totals (USD)
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    total:    { type: Number, required: true },

    // VNPay
    vnpayTxnRef:    { type: String, default: '' },
    vnpayAmount:    { type: Number, default: 0 }, // VND
    vnpayResponseCode: { type: String, default: '' },

    // Status: pending → paid → processing → shipped → delivered | cancelled
    status: { type: String, enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    trackingNumber: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
