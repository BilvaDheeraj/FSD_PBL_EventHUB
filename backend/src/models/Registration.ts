import mongoose, { Document, Schema } from 'mongoose';

export type RegistrationStatus = 'going' | 'waitlist' | 'cancelled';

export interface IRegistration extends Document {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    eventId: mongoose.Types.ObjectId;
    status: RegistrationStatus;
    qrCode?: string;
    createdAt: Date;
    updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
        status: {
            type: String,
            enum: ['going', 'waitlist', 'cancelled'],
            default: 'going',
        },
        qrCode: { type: String },
    },
    { timestamps: true }
);

RegistrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });
RegistrationSchema.index({ eventId: 1, status: 1 });

export default mongoose.model<IRegistration>('Registration', RegistrationSchema, 'registrations');
