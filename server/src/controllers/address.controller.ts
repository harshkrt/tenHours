import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import User from '../models/user.model';

//get all of the users addresses 
export const getAddresses = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user!._id);

    if (user) res.json(user.shippingAddresses);
    else {res.status(404);
         throw new Error('User not found');
        }
});

//add new address
export const addAddress = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user!._id);

    if (user) {
        user.shippingAddresses?.push(req.body);
        const updatedUser = await user.save();
        res.status(201).json(updatedUser.shippingAddresses);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

//update an address
export const updateAddress = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user!._id);

    if (user) {
        const address = user.shippingAddresses?.find(
            address => address._id?.toString() === req.params.addressId
        );
        
    }
});

//delete an address
export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user!._id);

       if (user) {
        const addressIndex = user.shippingAddresses?.findIndex(
            address => address._id?.toString() === req.params.addressId
        ) ?? -1;
        if (addressIndex !== -1) user.shippingAddresses!.splice(addressIndex, 1);
        const updatedUser = await user.save();
        res.json(updatedUser.shippingAddresses);
     } else {
        res.status(404);
        throw new Error('User not found');
     }
});