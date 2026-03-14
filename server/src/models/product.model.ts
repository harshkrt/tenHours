import mongoose, { Document, Schema, Model, Types } from "mongoose";

export interface IReview {
  user: Types.ObjectId;
  name: string;
  rating: number;
  comment: string;
}

export interface ISpecification {
  key: string;
  value: string;
  creaqtedAt?: Date;
}

export interface IProduct extends Document {
  name: string;
  description: string;
  images: string[];
  brand: string;
  category: string;
  retailPrice: number;
  wholesalePrice: number;
  countInStock: number;
  specifications: ISpecification[];
  reviews: IReview[];
  rating: number;
  numReviews: number;
}

const ReviewSchema: Schema<IReview> = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const ProductSchema: Schema<IProduct> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    brand: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    retailPrice: {
      type: Number,
      required: [true, "Retail price is required"],
      default: 0,
    },
    wholesalePrice: {
      type: Number,
      required: [true, "Wholesale price is required"],
      default: 0,
    },
    countInStock: {
      type: Number,
      required: true,
      default: 0,
    },
    specifications: [
      {
        key: { type: String },
        value: { type: String },
      },
    ],
    reviews: [ReviewSchema],
    rating: {
      type: Number,
      required: true,
      default: 0,
    },
    numReviews: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Product: Model<IProduct> = mongoose.model<IProduct>(
  "product",
  ProductSchema
);
export default Product;
