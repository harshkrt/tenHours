import asyncHandler from 'express-async-handler';
import Cart from '../models/cart.model';
import Product from '../models/product.model';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user!._id });
    if (cart) {
        res.json(cart);
    } else {
        // If no cart, return an empty one. Don't error.
        res.json({ user: req.user!._id, items: [] });
    }
});

// @desc    Add or update item in cart
// @route   POST /api/cart
// @access  Privatea
export const addItemToCart = asyncHandler(async (req, res) => {
    const { productId, qty, price, name, image } = req.body;
    let cart = await Cart.findOne({ user: req.user!._id });

    if (!cart) {
        // If no cart exists for the user, create a new one
        cart = await Cart.create({
            user: req.user!._id,
            items: [{ product: productId, qty, price, name, image }],
        });
    } else {
        // If cart exists, check if the item is already there
        const existItem = cart.items.find(item => item.product.toString() === productId);
        if (existItem) {
            existItem.qty = qty; // Or existItem.qty += qty
        } else {
            cart.items.push({ product: productId, qty, price, name, image });
        }
        await cart.save();
    }
    res.status(201).json(cart);
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
export const removeItemFromCart = asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ user: req.user!._id });
    if (cart) {
        cart.items = cart.items.filter(item => item.product.toString() !== req.params.productId);
        await cart.save();
        res.json(cart);
    } else {
        res.status(404);
        throw new Error('Cart not found');
    }
});

// HERE IS THE MERGE LOGIC
// @desc    Merge guest cart with user cart
// @route   POST /api/cart/merge
// @access  Private
export const mergeCart = asyncHandler(async (req, res) => {
    const { guestCartItems } = req.body; // Expect an array of cart items
    let userCart = await Cart.findOne({ user: req.user!._id });
    
    if (!userCart) {
        userCart = await Cart.create({ user: req.user!._id, items: [] });
    }

    // Loop through guest items and merge
    for (const guestItem of guestCartItems) {
        const existItem = userCart.items.find(item => item.product.toString() === guestItem._id);
        if (existItem) {
            // If item exists in user's DB cart, you can decide on merge logic
            // e.g., increase quantity, or use the guest's quantity.
            // Let's use guest quantity for simplicity.
            existItem.qty = guestItem.qty;
        } else {
            userCart.items.push({ 
                product: guestItem._id, 
                qty: guestItem.qty,
                price: guestItem.price,
                name: guestItem.name,
                image: guestItem.image
            });
        }
    }
    
    const updatedCart = await userCart.save();
    res.json(updatedCart);
});

export const updateCartItem = asyncHandler(async (req, res) => {
    // 1. Get productId and the new quantity from the request body
    const { productId, qty } = req.body;
    const newQty = Number(qty);

    if (!productId || isNaN(newQty) || newQty <= 0) {
        res.status(400);
        throw new Error('Invalid request data. Product ID and a positive quantity are required.');
    }
    
    // 2. Find the cart for the currently logged-in user
    const cart = await Cart.findOne({ user: req.user!._id });
    
    if (cart) {
        // 3. Find the specific item in the cart's 'items' array
        const itemToUpdate = cart.items.find(item => item.product.toString() === productId);

        if (itemToUpdate) {
            // Optional but recommended: Check against product stock
            const product = await Product.findById(productId);
            if (product && newQty > product.countInStock) {
                res.status(400);
                throw new Error('Requested quantity exceeds available stock.');
            }

            itemToUpdate.qty = newQty;

            await cart.save();
            
            res.status(200).json(cart);
        } else {
            res.status(404);
            throw new Error('Item not found in cart');
        }
    } else {
        res.status(404);
        throw new Error('Cart not found');
    }
});