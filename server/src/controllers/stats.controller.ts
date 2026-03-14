import asyncHandler from 'express-async-handler';
import Order from '../models/order.model';
import User from '../models/user.model';

//Get dashboard statistics
export const getDashboardStats = asyncHandler(async (req, res) => {
    const totalOrders = await Order.countDocuments({});

    const totalCustomers = await User.countDocuments({ role: { $ne: 'admin' } });

    const revenueData = await Order.aggregate([
        { $match: { isPaid: true } },
        { $group: {
            _id: null,
            totalRevenue: { $sum: '$totalPrice' }
        }}
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    const productsSoldData = await Order.aggregate([
        { $match: { isPaid: true } },
        { $unwind: '$orderItems' },
        { $group: {
            _id: null,
            totalQuantity: { $sum: '$orderItems.qty' }
        }}
    ]);
    const productsSold = productsSoldData[0]?.totalQuantity || 0;

    const currentYear = new Date().getFullYear();
    const monthlySales = await Order.aggregate([
        { $match: { 
            isPaid: true,
            createdAt: { $gte: new Date(`${currentYear}-01-01`), $lt: new Date(`${currentYear + 1}-01-01`) }
        }},
        { $group: {
            _id: { month: { $month: '$createdAt' } },
            totalSales: { $sum: '$totalPrice' }
        }},
        { $sort: { '_id.month': 1 } }
    ]);

    const recentOrders = await Order.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name');


    res.json({
        stats: {
            totalOrders,
            totalCustomers,
            totalRevenue,
            productsSold,
        },
        monthlySales,
        recentOrders
    });
});