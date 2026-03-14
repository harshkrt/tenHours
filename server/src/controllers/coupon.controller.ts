import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Coupon from '../models/coupon.model';

/* Coupon controllers
    apply coupon
    create coupon (admin)
    get all coupons (admin)
    delete coupon (admin) */

export const applyCoupon = asyncHandler(async (req: Request, res: Response) => {
    const {code} = req.body;
    const coupon = await Coupon.findOne({code: code.toUpperCase()});

    if (!coupon) {
        res.status(404);
        throw new Error('Coupon not Found');
    }

    if (!coupon.isActive || coupon.expiryDate < new Date()) {
        res.status(400);
        throw new Error('Coupon expired or Inactive');
    } 

    res.status(200).json({
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
    });
});

export const createCoupon = asyncHandler(async (req: Request, res: Response) => {
    const { code, discountType, discountValue, expiryDate } = req.body;

    const couponExists = await Coupon.findOne({ code: code.toUpperCase() });
    if (couponExists) {
        res.status(400);
        throw new Error('Coupon already exists');
    }

    const coupon = await Coupon.create({code, discountType, discountValue, expiryDate});
    res.status(201).json({coupon});
});


export const getAllCoupons = asyncHandler(async (req: Request, res: Response) => {
    const coupons = await Coupon.find({});
    res.status(200).json(coupons);
});


export const deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
    const coupon = await Coupon.findById(req.params.id);

    if (coupon) {
        await coupon.deleteOne();
        res.status(200).json({ message: 'Coupon deleted successfully' });
    } else {
        res.status(404);
        throw new Error('Coupon not found');
    }
});
