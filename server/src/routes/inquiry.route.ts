import express from 'express';
import { createInquiry, getAllInquiries, updateInquiryStatus, getMyInquiry } from '../controllers/inquiry.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/').post(authMiddleware, createInquiry).get(authMiddleware, isAdmin, getAllInquiries);
router.route('/:id').put(authMiddleware, isAdmin, updateInquiryStatus);
router.route('/my-inquiry').get(authMiddleware, getMyInquiry);

export default router;