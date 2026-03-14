import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/user.model';

export const getUserProfile = asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json(req.user);    
});

export const updateUserProfile = asyncHandler(async (req, res) => {
    const { name, shippingAddress } = req.body;
    const user = await User.findById(req.user!._id);
    
    if (user) {
        user.name = name || user.name;
        
        if (shippingAddress && typeof shippingAddress === 'object') {
            // If the user document doesn't have any shippingAddresses yet, initialize the array
            if (!user.shippingAddresses || user.shippingAddresses.length === 0) {
                user.shippingAddresses = [{
                    addressLine1: shippingAddress.addressLine1 || '',
                    addressLine2: shippingAddress.addressLine2 || '',
                    landmark: shippingAddress.landmark || '',
                    city: shippingAddress.city || '',
                    state: shippingAddress.state || '',
                    postalCode: shippingAddress.postalCode || '',
                    country: shippingAddress.country || '',
                    phone: shippingAddress.phone || ''
                }];
            } else {
                // Update the first shipping address in the array
                user.shippingAddresses[0].addressLine1 = shippingAddress.addressLine1;
                user.shippingAddresses[0].addressLine2 = shippingAddress.addressLine2;
                user.shippingAddresses[0].landmark = shippingAddress.landmark;
                user.shippingAddresses[0].city = shippingAddress.city;
                user.shippingAddresses[0].state = shippingAddress.state;
                user.shippingAddresses[0].postalCode = shippingAddress.postalCode;
                user.shippingAddresses[0].country = shippingAddress.country;
                user.shippingAddresses[0].phone = shippingAddress.phone;
            }
        }
        
        const updatedUser = await user.save();
        
        res.status(200).json({
             _id: updatedUser._id,
             name: updatedUser.name,
             email: updatedUser.email,
             role: updatedUser.role,
             shippingAddresses: updatedUser.shippingAddresses
        });
    } else {
        res.status(4404);
        throw new Error('User not found');
    }
});

export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await User.find({});
    res.status(200).json(users);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id);
    if (user) {
        user.name = req.body.name || user.name;
        user.role = req.body.role || user.role;

        const updatedUser = await user.save();
        res.status(200).json(updatedUser);  
    } else {
        res.status(404);
        throw new Error('User not Found');
    }
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id);
    if (user) {
        await user.deleteOne();
        res.status(200).json({message: 'User Removed'});
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});