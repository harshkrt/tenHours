import asyncHandler from 'express-async-handler';
import Order, { IOrder } from '../models/order.model';
import { IUser } from '../models/user.model';
import pgApi from '../config/cashfree'; 
import mongoose from 'mongoose';

//create cashfree session for an order
export const createCashfreeSession = asyncHandler(async (req, res) => {
    const { orderId } = req.body;

    console.log(`[CreateSession]: Received request for orderId: ${orderId}`);

    //validation check for valid ObjectId format
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
        console.error(`[CreateSession]: Invalid ObjectId format received: ${orderId}`);
        res.status(400);
        throw new Error("Invalid Order ID format.");
    }

    const order = await Order.findById(orderId).populate('user', 'name email phone') as (IOrder<IUser> & Document) | null;

    if (!order) {
        console.error(`[CreateSession]: Mongoose returned NULL for orderId: ${orderId}. Order does not exist or was not found.`);
        res.status(404);
        throw new Error("Order not found");
    } else {
        console.log(`[CreateSession]: Successfully found order with ID: ${order._id}`);
    }

    const request = {
        order_id: order.id,
        order_amount: order.totalPrice,
        order_currency: "INR",
        order_note: `Payment for order ${order.id}`,
        customer_details: {
            customer_id: order.user.id,
            customer_name: order.user.name,
            customer_email: order.user.email,
            customer_phone: order.shippingAddress.phone,
        },
        order_meta: {
            return_url: `${process.env.FRONTEND_URL}/payment-status?order_id=${order.id}`,
        }
    };

    try {
        const response = await pgApi.PGCreateOrder(request);
        res.json(response.data);
    } catch (error: any) {
        console.error("Error creating Cashfree session:", error.response?.data || error.message);
        res.status(500).json({ message: "Failed to create Cashfree payment session" });
    }
});


//Get payment status from Cashfree and update our order

export const getPaymentStatus = asyncHandler(async (req, res) => {
    const { order_id } = req.query;

    if (!order_id || typeof order_id !== 'string') {
        res.status(400);
        throw new Error("Order ID is required");
    }

    try {
        const response = await pgApi.PGFetchOrder(order_id);
        const cfOrder = response.data;

        if (cfOrder && cfOrder.order_status === "PAID") {
            //fetch payment details
            const order = await Order.findById(order_id);
            if (order) {
                order.isPaid = true;
                order.paidAt = new Date();
                order.orderStatus = "Processing";
                order.paymentResult = {
                    id: cfOrder.cf_order_id?.toString() || '',
                    orderId: cfOrder.order_id,
                    status: cfOrder.order_status,
                    signature: '', 
                    provider: "cashfree",
                };
                const updatedOrder = await order.save();
                res.json({ success: true, order: updatedOrder });
            } else {
                res.status(404);
                throw new Error("Order not found in our database");
            }
        } else {
             res.json({ success: false, status: cfOrder?.order_status || 'UNKNOWN' });
        }
    } catch (error: any) {
        console.error("Cashfree Status Check Error:", error.response?.data || error.message);
        res.status(500).json({ message: "Could not verify payment status." });
    }
});