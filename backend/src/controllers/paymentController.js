// VNPay payment controller
// Docs: https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/
// Sandbox credentials — đăng ký tại https://sandbox.vnpayment.vn/devreg/ để lấy tmnCode và hashSecret riêng.

import crypto from 'crypto';
import { URLSearchParams } from 'url';

const VNPAY = {
  tmnCode: process.env.VNPAY_TMN_CODE || 'CGKXXMF5',
  hashSecret: process.env.VNPAY_HASH_SECRET || 'VOFJBQLHBXRUABQKEVVQHYRRDQOWJFZQ',
  url: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  returnUrl: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/order-success',
};

function getIpAddr(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.connection?.remoteAddress ||
    '127.0.0.1'
  );
}

function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getFullYear().toString() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  );
}

function sortObject(obj) {
  return Object.keys(obj)
    .sort()
    .reduce((acc, key) => { acc[key] = obj[key]; return acc; }, {});
}

// POST /api/payment/vnpay/create
// Body: { amount: number (VNĐ), orderInfo?: string }
export const createOrder = async (req, res) => {
  try {
    const { amount, orderInfo } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const txnRef = Date.now().toString();
    const createDate = formatDate(new Date());

    const params = sortObject({
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: VNPAY.tmnCode,
      vnp_Amount: amount * 100,        // VNPay yêu cầu nhân 100
      vnp_CurrCode: 'VND',
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: orderInfo || 'Thanh toan don hang Prototype II',
      vnp_OrderType: 'other',
      vnp_Locale: 'vn',
      vnp_ReturnUrl: VNPAY.returnUrl,
      vnp_IpAddr: getIpAddr(req),
      vnp_CreateDate: createDate,
    });

    // Secure hash: HMAC-SHA512 của query string đã sort
    const signData = new URLSearchParams(params).toString();
    const secureHash = crypto
      .createHmac('sha512', VNPAY.hashSecret)
      .update(Buffer.from(signData, 'utf-8'))
      .digest('hex');

    const paymentUrl =
      VNPAY.url + '?' + signData + '&vnp_SecureHash=' + secureHash;

    res.json({ order_url: paymentUrl, txn_ref: txnRef });
  } catch (err) {
    console.error('VNPay createOrder error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/payment/vnpay/return  (VNPay redirect sau thanh toán — optional, dùng khi xử lý server-side)
// POST /api/payment/vnpay/ipn    (VNPay IPN — server-to-server notification)
export const ipn = (req, res) => {
  try {
    const vnpParams = { ...req.query };
    const secureHash = vnpParams['vnp_SecureHash'];
    delete vnpParams['vnp_SecureHash'];
    delete vnpParams['vnp_SecureHashType'];

    const sorted = sortObject(vnpParams);
    const signData = new URLSearchParams(sorted).toString();
    const checkHash = crypto
      .createHmac('sha512', VNPAY.hashSecret)
      .update(Buffer.from(signData, 'utf-8'))
      .digest('hex');

    if (checkHash !== secureHash) {
      return res.json({ RspCode: '97', Message: 'Fail checksum' });
    }

    const responseCode = vnpParams['vnp_ResponseCode'];
    if (responseCode === '00') {
      console.log('✅ VNPay payment confirmed:', vnpParams['vnp_TxnRef'], '| amount:', vnpParams['vnp_Amount']);
      // TODO: mark order as paid in DB using vnpParams['vnp_TxnRef']
    }

    res.json({ RspCode: '00', Message: 'Confirm Success' });
  } catch (err) {
    console.error('VNPay IPN error:', err.message);
    res.json({ RspCode: '99', Message: err.message });
  }
};
