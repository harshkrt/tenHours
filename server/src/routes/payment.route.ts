import express from 'express';
import { createRazorpayOrder, verifyRazorpayPayment } from '../controllers/payment.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/create-razorpay-order', authMiddleware, createRazorpayOrder);
router.post('/verify-razorpay-payment', authMiddleware, verifyRazorpayPayment);

export default router;
