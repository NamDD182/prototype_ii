import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

// POST /api/orders — called from frontend after successful VNPay payment
export async function createOrder(req, res) {
  try {
    const order = await Order.create(req.body);

    // Decrement stock for each item if order is paid
    if (order.status === 'paid') {
      for (const item of order.items) {
        await Product.updateOne(
          { slug: item.productId },
          { $inc: { [`stock.${item.size}`]: -item.qty } }
        );
      }
    }

    res.status(201).json({ ok: true, orderId: order._id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// GET /api/admin/orders — list all orders, newest first
export async function listOrders(req, res) {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  res.json(orders);
}

// GET /api/admin/revenue — summary stats
export async function getRevenue(req, res) {
  const orders = await Order.find({ status: 'paid' }).lean();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders  = orders.length;

  // Revenue by month (last 6 months)
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: d.toLocaleString('en', { month: 'short', year: '2-digit' }),
      year:  d.getFullYear(),
      month: d.getMonth(),
      revenue: 0,
      orders: 0,
    });
  }
  for (const o of orders) {
    const d = new Date(o.createdAt);
    const m = months.find(
      (m) => m.year === d.getFullYear() && m.month === d.getMonth()
    );
    if (m) { m.revenue += o.total; m.orders += 1; }
  }

  // Top products
  const productMap = {};
  for (const o of orders) {
    for (const item of o.items) {
      if (!productMap[item.productId]) {
        productMap[item.productId] = { name: item.name, qty: 0, revenue: 0 };
      }
      productMap[item.productId].qty     += item.qty;
      productMap[item.productId].revenue += item.price * item.qty;
    }
  }
  const topProducts = Object.entries(productMap)
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  res.json({ totalRevenue, totalOrders, months, topProducts });
}

// PATCH /api/admin/orders/:id/status
export async function updateOrderStatus(req, res) {
  const existing = await Order.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const newStatus = req.body.status;
  const trackingNumber = req.body.trackingNumber;
  const wasPaid = existing.status === 'paid';
  const nowPaid = newStatus === 'paid';

  existing.status = newStatus;
  if (trackingNumber !== undefined) existing.trackingNumber = trackingNumber;
  await existing.save();

  // Decrement stock when transitioning to paid (if not already paid)
  if (!wasPaid && nowPaid) {
    for (const item of existing.items) {
      await Product.updateOne(
        { slug: item.productId },
        { $inc: { [`stock.${item.size}`]: -item.qty } }
      );
    }
  }

  res.json(existing);
}
