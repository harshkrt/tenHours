import express from 'express';
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    createProductReview
} from '../controllers/product.controller';
import { authMiddleware, isAdmin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
  .get(getAllProducts) // Public
  .post(authMiddleware, isAdmin, createProduct);

router.route('/:id/reviews')
  .post(authMiddleware, createProductReview);

router.route('/:id')
  .get(getProductById)
  .put(authMiddleware, isAdmin, updateProduct)
  .delete(authMiddleware, isAdmin, deleteProduct);

export default router;