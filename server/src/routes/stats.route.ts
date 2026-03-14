import express from 'express';
import { getDashboardStats } from '../controllers/stats.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.get('/summary', authMiddleware, isAdmin, getDashboardStats);

export default router;