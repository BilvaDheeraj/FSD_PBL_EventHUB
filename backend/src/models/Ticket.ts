import mongoose, { Document, Schema } from 'mongoose';

export interface ITicket extends Document {
    _id: mongoose.Types.ObjectId;
    registrationId: mongoose.Types.ObjectId;
    eventId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    qrData: string;
    isUsed: boolean;
    createdAt: Date;
}

const TicketSchema = new Schema<ITicket>(
    {
        registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true, unique: true },
        eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        qrData: { type: String, required: true, unique: true },
        isUsed: { type: Boolean, default: false },
    },
    { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

TicketSchema.index({ eventId: 1 });
TicketSchema.index({ userId: 1 });

export default mongoose.model<ITicket>('Ticket', TicketSchema, 'tickets');
