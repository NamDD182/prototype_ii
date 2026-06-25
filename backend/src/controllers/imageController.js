// Image controller — request handlers for the image API.
import { Image } from '../models/Image.js';

// GET /api/images/:productId  → list available image indexes
export async function listImages(req, res) {
  const docs = await Image.find({ productId: req.params.productId })
    .select('index')
    .sort('index')
    .lean();
  res.json({ productId: req.params.productId, indexes: docs.map((d) => d.index) });
}

// GET /api/images/:productId/:index  → serve the image binary
export async function getImage(req, res) {
  try {
    const img = await Image.findOne({
      productId: req.params.productId,
      index: Number(req.params.index),
    });
    if (!img || !img.data) return res.status(404).send('Not found');
    res.set('Content-Type', img.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'no-store');
    // Ensure we send a real Buffer (binary), not a serialized object.
    res.send(Buffer.from(img.data));
  } catch (err) {
    console.error('getImage error:', err.message);
    res.status(500).send('Error loading image');
  }
}

// PUT /api/images/:productId/:index  → upload / replace
// Accepts the uploaded file under ANY field name (first file wins),
// so it works regardless of what key Postman/the client uses.
export async function upsertImage(req, res) {
  const file = req.file || (Array.isArray(req.files) && req.files[0]);
  if (!file) return res.status(400).json({ error: 'No image file provided' });
  const { productId } = req.params;
  const index = Number(req.params.index);
  const doc = await Image.findOneAndUpdate(
    { productId, index },
    { productId, index, contentType: file.mimetype, data: file.buffer },
    { upsert: true, new: true }
  );
  res.json({ productId: doc.productId, index: doc.index, contentType: doc.contentType });
}

// DELETE /api/images/:productId/:index
export async function deleteImage(req, res) {
  await Image.deleteOne({
    productId: req.params.productId,
    index: Number(req.params.index),
  });
  res.json({ ok: true });
}
// POST /api/images/:productId/reorder
// Body: { order: [2, 0, 1] } — order[newIndex] = oldIndex
export async function reorderImages(req, res) {
  const { productId } = req.params;
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be an array' });

  // Fetch all images involved
  const oldIndices = [...new Set(order)];
  const images = await Image.find({ productId, index: { $in: oldIndices } }).lean();
  const imgMap = Object.fromEntries(images.map((img) => [img.index, img]));

  // Move to temp indices (offset 1000) to avoid unique-index conflicts
  for (const oldIdx of oldIndices) {
    await Image.updateOne({ productId, index: oldIdx }, { $set: { index: oldIdx + 1000 } });
  }

  // Assign final indices
  for (let newIdx = 0; newIdx < order.length; newIdx++) {
    const oldIdx = order[newIdx];
    if (imgMap[oldIdx]) {
      await Image.updateOne({ productId, index: oldIdx + 1000 }, { $set: { index: newIdx } });
    }
  }

  res.json({ ok: true });
}
