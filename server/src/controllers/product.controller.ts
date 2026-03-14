import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Product, { IReview } from '../models/product.model';

/* PRoduct controllers
get all products
get product by id
create Product review
create product (admin)
update product (admin)
delete product (admin)
*/

export const getAllProducts = asyncHandler(async (req: Request, res: Response) => {
    const product = await Product.find({});
    res.status(200).json(product);
});

export const getProductById = asyncHandler(async (req: Request, res: Response) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        res.status(200).json(product);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});


export const createProduct = asyncHandler(async (req: Request, res: Response) => {
    const {name, description, images, brand, category, retailPrice, wholesalePrice, countInStock} = req.body;

    const product = new Product({
        name,
        description,
        images,
        brand,
        category,
        retailPrice,
        wholesalePrice,
        countInStock,
        user: req.user!.id,
    });

    const createdProduct = product.save();
    res.status(201).json(createdProduct);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
    const {name, description, images, brand, category, retailPrice, wholesalePrice, countInStock} = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
        product.name = name || product.name;
        product.description = description || product.description;
        product.images = images || product.images;
        product.brand = brand || product.brand;
        product.category = category || product.category;
        product.retailPrice = retailPrice ?? product.retailPrice;
        product.wholesalePrice = wholesalePrice ?? product.wholesalePrice;
        product.countInStock = countInStock ?? product.countInStock;

        const updatedProduct = await product.save();
        res.status(200).json(updatedProduct);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        await product.deleteOne();
        res.json({msg: 'product removed'});
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

export const createProductReview = asyncHandler(async (req: Request, res: Response) => {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
        const user = req.user as { _id: string };
        const alreadyReviewed = product.reviews.find(
            r => r.user.toString() === user._id.toString()
        );

        if (alreadyReviewed) {
            res.status(400);
            throw new Error('Product already reviewed');
        }

        const review: IReview = {
            name: req.user!.name,
            rating: Number(rating),
            comment,
            user: req.user && (req.user as any)._id,
        }

        product.reviews.push(review);
        product.numReviews = product.reviews.length;
        product.rating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

        await product.save();
        res.status(201).json({msg: 'Review added'});
    } else {
        res.status(404);
        throw new Error('Product not Found');
    }
});