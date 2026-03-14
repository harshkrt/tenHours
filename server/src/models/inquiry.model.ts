import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IInquiry extends Document {
  user: mongoose.Types.ObjectId; 
  name: string;
  email: string;
  gstin: string;
  phone: string;
  message?: string;
  productName: string;
  productId: string;
  status: 'pending' | 'approved' | 'rejected';
}

const InquirySchema: Schema<IInquiry> = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  gstin: { type: String, required: true },
  phone: { type: String, required: true },
  message: { type: String },
  productName: { type: String, required: true },
  productId: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
}, { timestamps: true });

const Inquiry: Model<IInquiry> = mongoose.model<IInquiry>('Inquiry', InquirySchema);
export default Inquiry;