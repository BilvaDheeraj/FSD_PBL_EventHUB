import mongoose, { Document, Schema } from 'mongoose';

export type PaymentStatus = 'pending' | 'completed' | 'refunded' | 'failed';

export interface IPayment extends Document {
    _id: mongoose.Types.ObjectId;
    registrationId: mongoose.Types.ObjectId;
    amount: number;
    currency: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    status: PaymentStatus;
    receipt?: string;
    createdAt: Date;
    updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
    {
        registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true, unique: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'INR' },
        razorpayOrderId: { type: String },
        razorpayPaymentId: { type: String },
        razorpaySignature: { type: String },
        status: {
            type: String,
            enum: ['pending', 'completed', 'refunded', 'failed'],
            default: 'pending',
        },
        receipt: { type: String },
    },
    { timestamps: true }
);

export default mongoose.model<IPayment>('Payment', PaymentSchema, 'payments');
