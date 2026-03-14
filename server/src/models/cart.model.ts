import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export interface ICartItem {
  product: Types.ObjectId;
  qty: number;
  price: number; // Price at the time it was added
  // Add other details you need like 'name' and 'image' to avoid extra lookups
  name: string;
  image: string;
}

export interface ICart extends Document {
  user: Types.ObjectId;
  items: ICartItem[];
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
}, { _id: false }); // Don't create separate IDs for subdocuments

const CartSchema: Schema<ICart> = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // Each user can only have one cart
  },
  items: [CartItemSchema],
}, {
  timestamps: true
});

const Cart: Model<ICart> = mongoose.model<ICart>('Cart', CartSchema);
export default Cart;