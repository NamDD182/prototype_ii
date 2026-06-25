import { Router } from 'express';
import { createOrder, ipn } from '../controllers/paymentController.js';

const router = Router();

// Tạo VNPay payment URL — frontend redirect user sang đây
router.post('/vnpay/create', createOrder);

// VNPay IPN — server-to-server notification sau khi thanh toán
router.get('/vnpay/ipn', ipn);

export default router;
