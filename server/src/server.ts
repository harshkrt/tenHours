import dotenv from 'dotenv';
dotenv.config();
console.log("--- .env CHECK ---");
console.log("BREVO KEY LOADED:", process.env.BREVO_API_KEY ? 'Yes, key is present' : 'No, key is UNDEFINED');
console.log("-------------------");
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import connectDB from './config/db';
import { notFound, errorHandler } from './middleware/error.middleware';
import authRoutes from './routes/auth.route';
import couponRoutes from './routes/coupon.route';
import userRoutes from './routes/user.route';
import productRoutes from './routes/product.route';
import orderRoutes from './routes/order.route';
import cartRoutes from './routes/cart.route';
import inquiryRoutes from './routes/inquiry.route';
import paymentRoutes from './routes/payment.route';
import statsRoutes from './routes/stats.route';
import addressRoutes from './routes/address.route';
import uploadRoutes from './routes/upload.routes';

connectDB();
const app: Express = express();
const PORT = process.env.PORT || 5001;

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// A simple route to check if the server is running
app.get('/api/healthcheck', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Server is up and running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/uploads', uploadRoutes);


app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
