import { Product } from '../models/Product.js';

function toClient(p) {
  const obj = p.toObject({ virtuals: true });
  if (obj.stock instanceof Map) obj.stock = Object.fromEntries(obj.stock);
  return obj;
}

// GET /api/products — only published + past scheduledAt
export async function getProducts(req, res) {
  const now = new Date();
  const products = await Product.find({
    isPublished: true,
    $or: [{ scheduledAt: null }, { scheduledAt: { $lte: now } }],
  }).sort({ createdAt: -1 });
  res.json(products.map(toClient));
}

// GET /api/products/:slug
export async function getProduct(req, res) {
  const now = new Date();
  const product = await Product.findOne({
    slug: req.params.slug,
    isPublished: true,
    $or: [{ scheduledAt: null }, { scheduledAt: { $lte: now } }],
  });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(toClient(product));
}
