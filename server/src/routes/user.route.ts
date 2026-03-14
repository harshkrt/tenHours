import express from 'express';
import { getUserProfile, updateUserProfile, getAllUsers, updateUser, deleteUser } from '../controllers/user.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';
const router = express.Router();

// user routes
router.route('/profile')
.get(authMiddleware, getUserProfile)
.put(authMiddleware, updateUserProfile);

// admin routes
router.route('/')
.get(authMiddleware, isAdmin, getAllUsers);

router.route('/:id')
.put(authMiddleware, isAdmin, updateUser)
.delete(authMiddleware, isAdmin, deleteUser);

export default router;