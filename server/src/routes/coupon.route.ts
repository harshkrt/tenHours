import express from 'express';
import {
    applyCoupon,
    createCoupon,
    getAllCoupons,
    deleteCoupon
} from '../controllers/coupon.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/apply')
  .post(authMiddleware, applyCoupon);

// ----- Admin Only Routes -----
router.route('/')
  .get(authMiddleware, isAdmin, getAllCoupons)
  .post(authMiddleware, isAdmin, createCoupon);

router.route('/:id')
  .delete(authMiddleware, isAdmin, deleteCoupon);

export default router;