import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IShippingAddress {
  _id?: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

//interface of user
export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: "customer" | "wholesaler" | "admin";
  isActive: boolean;
  shippingAddresses?: IShippingAddress[];
  isVerified: boolean;
  otp: string | null;
  otpExpires: Date | null;
  otpAttempts: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["customer", "wholesaler", "admin"],
      required: true,
      default: "customer",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    shippingAddresses: [
      {
        addressLine1: { type: String, default: "" },
        addressLine2: { type: String, default: "" },
        landmark: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        postalCode: { type: String, default: "" },
        country: { type: String, default: "" },
        phone: { type: String, default: "" },
      },
    ],
    isVerified: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpires: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password") && !this.password) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password as string, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema);
export default User;
