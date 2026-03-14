import mongoose, { Document, Schema, Model } from "mongoose";

//interface for coupon
export interface ICoupon extends Document {
    code: string;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    expiryDate: Date;
    isActive: boolean;
};

const CouponSchema: Schema<ICoupon> = new Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
    },
    discountType: {
        type: String,
        required: true,
        enum: ['percent', 'fixed'],
    },
    discountValue: {
        type: Number,
        required: true,
    },
    expiryDate: {
        type: Date,
        required: true,
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true,
    }
}, {
    timestamps: true,
});

const Coupon: Model<ICoupon> = mongoose.model<ICoupon>('Coupon', CouponSchema);
export default Coupon;