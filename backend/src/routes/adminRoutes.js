import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import {
  login,
  listProducts, createProduct, updateProduct, deleteProduct,
  updateStock, updatePublish, updateSizeChart,
} from '../controllers/adminController.js';
import { listOrders, getRevenue, updateOrderStatus } from '../controllers/orderController.js';

const router = Router();

router.post('/login', login);

router.use(requireAdmin);

// Products
router.get('/products',                   listProducts);
router.post('/products',                  createProduct);
router.put('/products/:slug',             updateProduct);
router.delete('/products/:slug',          deleteProduct);
router.patch('/products/:slug/stock',     updateStock);
router.patch('/products/:slug/publish',   updatePublish);
router.patch('/products/:slug/sizechart', updateSizeChart);

// Orders & revenue
router.get('/orders',                     listOrders);
router.get('/revenue',                    getRevenue);
router.patch('/orders/:id/status',        updateOrderStatus);

export default router;
