// This file can be shared between frontend and backend in a monorepo, or just used on the frontend.

export interface IReview {
  _id: string;
  name: string;
  user: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ISpecification {
    key: string;
    value: string;
}

export interface IProduct {
  _id: string;
  name: string;
  images: string[];
  description: string;
  brand: string;
  category: string;
  retailPrice: number;
  wholesalePrice: number;
  countInStock: number;
  rating: number;
  numReviews: number;
  reviews: IReview[];
  specifications: ISpecification[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
    product: string;
    qty: number;
    price: number;
    name: string;
    image: string;
    countInStock: number;
}

export interface UserInfo {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "wholesaler" | "admin";
  token: string;
}

export interface PopulatedUser {
    _id: string;
    name: string;
    email: string;
}

export interface IInquiry {
  _id: string;
  user: PopulatedUser;
  name: string;
  email: string;
  gstin: string;
  phone: string;
  message?: string;
  productName: string;
  productId: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface IAddress {
  _id: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface IPaymentResult {
  id: string;
  orderId?: string;
  signature?: string;
  status: string;
  provider: string;
}
export interface IOrder {
  _id: string;
  user: PopulatedUser;
  orderItems: CartItem[];
  shippingAddress: IAddress;
  paymentMethod: string;
  paymentResult?: IPaymentResult;
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  orderStatus: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  isPaid: boolean;
  paidAt?: string;                 
  isDelivered: boolean;
  deliveredAt?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}