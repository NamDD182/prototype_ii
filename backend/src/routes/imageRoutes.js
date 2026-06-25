import { Router } from 'express';
import multer from 'multer';
import {
  listImages, getImage, upsertImage, deleteImage, reorderImages,
} from '../controllers/imageController.js';
import { requireAdmin } from '../middleware/auth.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

const router = Router();

router.get('/:productId', listImages);
router.get('/:productId/:index', getImage);
router.put('/:productId/:index', upload.any(), upsertImage);
router.delete('/:productId/:index', deleteImage);
router.post('/:productId/reorder', requireAdmin, reorderImages);

export default router;
