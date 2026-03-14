import express from 'express';
import {
    createOrder,
    getOrderById,
    getMyOrders,
    updateOrderStatus
} from '../controllers/order.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
  .post(authMiddleware, createOrder);

router.route('/my-orders')
  .get(authMiddleware, getMyOrders);

router.route('/:id')
  .get(authMiddleware, getOrderById);

router.route('/:id/status')
  .put(authMiddleware, isAdmin, updateOrderStatus);

export default router;