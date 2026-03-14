import express from 'express';
import { getAddresses, addAddress, updateAddress, deleteAddress } from '../controllers/address.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();

router.use(authMiddleware);

router.route('/')
    .get(getAddresses)
    .post(addAddress);
    
router.route('/:addressId')
    .put(updateAddress)
    .delete(deleteAddress);

export default router;