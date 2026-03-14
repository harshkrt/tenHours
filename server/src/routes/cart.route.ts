import express from 'express';
import { 
    getCart, 
    addItemToCart, 
    removeItemFromCart, 
    mergeCart,
    updateCartItem
} from '../controllers/cart.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();

router.use(authMiddleware);

router.route('/')
    .get(getCart)
    .post(addItemToCart);

router.post('/merge', mergeCart);

router.put('/item', updateCartItem);
router.delete('/item/:productId', removeItemFromCart);

export default router;