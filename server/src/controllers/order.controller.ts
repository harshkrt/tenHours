import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Order, { IOrderItem} from '../models/order.model';
import Product from '../models/product.model';


/*
create order
get order by id
get my orders
ger all orders (admin)
update order status (admin) */

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;

    if (!orderItems || orderItems.length === 0) {
        res.status(404);
        throw new Error('No order items found');
    }

    const verifiedOrderItems: IOrderItem[] = [];
    for (const item of orderItems) {
        const product = await Product.findById(item.product);

        if (!product) {
            res.status(404);
            throw new Error(`Product not found ${item.name}`);
        }

        const price = req.user!.role === 'wholesaler' ? product.wholesalePrice : product.retailPrice;

        verifiedOrderItems.push({
            ...item,
            price,
        });

        product.countInStock -= item.qty;
        await product.save();
    }

    //recalculate totals on server
    const serverItemsPrice = verifiedOrderItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const serverTotalPrice = serverItemsPrice + Number(taxPrice) + Number(shippingPrice);

    const order = new Order({
    orderItems: verifiedOrderItems,
    user: req.user!._id,
    shippingAddress,
    paymentMethod,
    itemsPrice: serverItemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice: serverTotalPrice
    });

    const createdOrder = await order.save();
    console.log(`[CreateOrder]: Order successfully created with ID: ${createdOrder._id}`);
    res.status(201).json(createdOrder);
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
        if (order.user._id._bsontype.toString() != req.user!._id && req.user!.role != 'admin') {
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

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.isPaid = req.body.isPaid ?? order.isPaid;
        order.paidAt = req.body.isPaid ? new Date() : undefined;
        order.isDelivered = req.body.isDelivered ?? order.isDelivered;
        order.deliveredAt = req.body.isDelivered ? new Date() : undefined;
        order.orderStatus = req.body.orderStatus || order.orderStatus;

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});



