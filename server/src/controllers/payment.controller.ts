import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/order.model';
import { calculateItemsPrice, decrementStock } from './order.controller';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const createRazorpayOrder = asyncHandler(async (req: Request, res: Response) => {
    const { orderItems, taxPrice, shippingPrice } = req.body;

    const { itemsPrice } = await calculateItemsPrice(orderItems, req.user!.role);
    const totalPrice = itemsPrice + Number(taxPrice || 0) + Number(shippingPrice || 0);

    // Razorpay caps `receipt` at 40 characters.
    const receipt = `rcpt_${Date.now()}_${req.user!.id.slice(-8)}`;

    const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalPrice * 100),
        currency: 'INR',
        receipt,
    });

    res.json({
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID,
    });
});

export const verifyRazorpayPayment = asyncHandler(async (req: Request, res: Response) => {
    const {
        razorpay_order_id, razorpay_payment_id, razorpay_signature,
        orderItems, shippingAddress, paymentMethod, taxPrice, shippingPrice,
    } = req.body;

    const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

    if (generatedSignature !== razorpay_signature) {
        res.status(400);
        throw new Error('Payment verification failed. Invalid signature.');
    }

    const { pricedItems, itemsPrice } = await calculateItemsPrice(orderItems, req.user!.role);
    const totalPrice = itemsPrice + Number(taxPrice || 0) + Number(shippingPrice || 0);

    const paidRazorpayOrder = await razorpay.orders.fetch(razorpay_order_id);
    if (Number(paidRazorpayOrder.amount) !== Math.round(totalPrice * 100)) {
        res.status(400);
        throw new Error('Paid amount does not match the order total.');
    }

    await decrementStock(pricedItems);

    const order = await Order.create({
        user: req.user!._id,
        orderItems: pricedItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        orderStatus: 'Processing',
        isPaid: true,
        paidAt: new Date(),
        paymentResult: {
            id: razorpay_payment_id,
            orderId: razorpay_order_id,
            signature: razorpay_signature,
            status: 'success',
            provider: 'Razorpay',
        },
    });

    res.status(201).json({ success: true, order });
});
