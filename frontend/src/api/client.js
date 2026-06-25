// Thin client for the image API backed by MongoDB.
// In dev, Vite proxies /api -> http://localhost:4000 (see vite.config.js).
// Override with VITE_API_BASE for a deployed backend.

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Direct URL to an image binary stored in MongoDB.
// Used as an <img src>; the browser fetches it lazily.
export function imageUrl(productId, index = 0) {
  return `${BASE}/api/images/${productId}/${index}`;
}

// Fetch the list of available image indexes for a product.
export async function fetchImageList(productId) {
  const res = await fetch(`${BASE}/api/images/${productId}`);
  if (!res.ok) throw new Error(`Failed to load images for ${productId}`);
  return res.json(); // -> { productId, indexes: number[] }
}

// Upload/replace an image for a product at a given index (admin/seed use).
export async function uploadImage(productId, index, file) {
  const form = new FormData();
  form.append('image', file);
  const res = await fetch(`${BASE}/api/images/${productId}/${index}`, {
    method: 'PUT',
    body: form,
  });
  if (!res.ok) throw new Error('Upload failed');
  return res.json();
}
