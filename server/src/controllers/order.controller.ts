import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Order, { IOrder, IOrderItem} from '../models/order.model';
import { IUser } from '../models/user.model';
import Product from '../models/product.model';


export const calculateItemsPrice = async (orderItems: any[], userRole: string): Promise<{ pricedItems: IOrderItem[], itemsPrice: number }> => {
    if (!orderItems || orderItems.length === 0) {
        throw new Error('No order items found');
    }

    const pricedItems: IOrderItem[] = [];
    for (const item of orderItems) {
        const product = await Product.findById(item.product);

        if (!product) {
            throw new Error(`Product not found: ${item.name}`);
        }

        const price = userRole === 'wholesaler' ? product.wholesalePrice : product.retailPrice;
        pricedItems.push({ ...item, price });
    }

    const itemsPrice = pricedItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    return { pricedItems, itemsPrice };
};

export const decrementStock = async (orderItems: IOrderItem[]) => {
    for (const item of orderItems) {
        const product = await Product.findById(item.product);
        if (!product) {
            throw new Error(`Product not found: ${item.name}`);
        }
        product.countInStock -= item.qty;
        await product.save();
    }
};

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email') as (IOrder<IUser> | null);

    if (order) {
        if (order.user.id !== req.user!.id && req.user!.role !== 'admin') {
            res.status(401);
            throw new Error('Not authorized to view the order');
        }

        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const orders = await Order.find({user: req.user!._id});
    res.json(orders);
});

export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        if (req.body.isPaid !== undefined) {
            order.isPaid = req.body.isPaid;
            order.paidAt = req.body.isPaid ? (order.paidAt ?? new Date()) : undefined;
        }

        order.orderStatus = req.body.orderStatus || order.orderStatus;

        if (order.orderStatus === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = order.deliveredAt ?? new Date();
        } else if (req.body.isDelivered !== undefined) {
            order.isDelivered = req.body.isDelivered;
            order.deliveredAt = req.body.isDelivered ? (order.deliveredAt ?? new Date()) : undefined;
        }

        if (order.orderStatus === 'Shipped') {
            if (!req.body.trackingNumber && !order.trackingNumber) {
                res.status(400);
                throw new Error('A tracking number is required to mark an order as Shipped.');
            }
            if (req.body.trackingNumber) {
                order.trackingNumber = req.body.trackingNumber;
            }
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});



