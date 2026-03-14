import express from 'express';
import { createCashfreeSession, getPaymentStatus } from '../controllers/payment.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();
router.use(authMiddleware);

router.post('/create-session', createCashfreeSession);
router.get('/status/:orderId', getPaymentStatus);

export default router;