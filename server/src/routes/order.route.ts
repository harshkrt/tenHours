import express from 'express';
import {
    getOrderById,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
} from '../controllers/order.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
  .get(authMiddleware, isAdmin, getAllOrders);

router.route('/my-orders')
  .get(authMiddleware, getMyOrders);

router.route('/:id')
  .get(authMiddleware, getOrderById);

router.route('/:id/status')
  .put(authMiddleware, isAdmin, updateOrderStatus);

export default router;
