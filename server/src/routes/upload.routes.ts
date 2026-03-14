import express from 'express';
import asyncHandler from 'express-async-handler';
import upload from '../config/cloudinary';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.post(
    '/',
    authMiddleware,
    isAdmin,
    upload.single('image'),

    asyncHandler( async (req, res) => {
        if (!req.file) {
            res.status(400).json({ message: 'No file uploaded' });
            return;
        }

        res.status(200).json({ 
            message: 'File uploaded successfully',
            imageUrl: req.file.path,
        });
    })
);

export default router;