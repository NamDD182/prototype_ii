import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { Product } from '../models/Product.js';
import { Image } from '../models/Image.js';

// ── Auth ─────────────────────────────────────────────────────────────────────

// POST /api/admin/login
export async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required' });

  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: admin._id, username }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  res.json({ token });
}

// ── Products (admin — all fields, including unpublished) ──────────────────────

function toClient(p) {
  const obj = p.toObject ? p.toObject({ virtuals: true }) : p;
  // Convert Map to plain object for JSON
  if (obj.stock instanceof Map) {
    obj.stock = Object.fromEntries(obj.stock);
  }
  return obj;
}

// GET /api/admin/products
export async function listProducts(req, res) {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products.map(toClient));
}

// POST /api/admin/products
export async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201).json(toClient(product));
}

// PUT /api/admin/products/:slug
export async function updateProduct(req, res) {
  const product = await Product.findOneAndUpdate(
    { slug: req.params.slug },
    req.body,
    { new: true, runValidators: true }
  );
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(toClient(product));
}

// DELETE /api/admin/products/:slug
export async function deleteProduct(req, res) {
  await Product.deleteOne({ slug: req.params.slug });
  // Also remove images
  await Image.deleteMany({ productId: req.params.slug });
  res.json({ ok: true });
}

// PATCH /api/admin/products/:slug/stock
// Body: { size: 'M', qty: 5 }  OR  { stock: { XS:1, S:5, M:10, L:5, XL:0 } }
export async function updateStock(req, res) {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) return res.status(404).json({ error: 'Not found' });

  if (req.body.stock) {
    // Replace entire stock map
    for (const [size, qty] of Object.entries(req.body.stock)) {
      product.stock.set(size, Number(qty));
    }
  } else if (req.body.size !== undefined && req.body.qty !== undefined) {
    product.stock.set(req.body.size, Number(req.body.qty));
  }

  await product.save();
  res.json(toClient(product));
}

// PATCH /api/admin/products/:slug/sizechart
// Body: { cols: ['SIZE','CHEST',...], rows: [['XS','100',...], ...] }
export async function updateSizeChart(req, res) {
  const product = await Product.findOneAndUpdate(
    { slug: req.params.slug },
    { sizeChart: req.body },
    { new: true }
  );
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(toClient(product));
}

// PATCH /api/admin/products/:slug/publish
// Body: { isPublished: true/false, scheduledAt: ISO string or null }
export async function updatePublish(req, res) {
  const update = {};
  if (req.body.isPublished !== undefined) update.isPublished = req.body.isPublished;
  if ('scheduledAt' in req.body) update.scheduledAt = req.body.scheduledAt || null;

  const product = await Product.findOneAndUpdate(
    { slug: req.params.slug },
    update,
    { new: true }
  );
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(toClient(product));
}
