import mongoose, { Document, Schema } from 'mongoose';

export type EventCategory = 'workshop' | 'hackathon' | 'seminar' | 'competition' | 'meetup';
export type EventVisibility = 'public' | 'college_only' | 'invited';

export interface IEvent extends Document {
    _id: mongoose.Types.ObjectId;
    title: string;
    slug: string;
    description: string;
    bannerUrl?: string;
    category: EventCategory;
    date: Date;
    endDate?: Date;
    venue: string;
    onlineLink?: string;
    maxParticipants: number;
    deadline: Date;
    visibility: EventVisibility;
    isPaid: boolean;
    ticketPrice: number;
    organizerId: mongoose.Types.ObjectId;
    collegeId?: mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
    {
        title: { type: String, required: true },
        slug: { type: String, required: true, unique: true },
        description: { type: String, required: true },
        bannerUrl: { type: String },
        category: {
            type: String,
            enum: ['workshop', 'hackathon', 'seminar', 'competition', 'meetup'],
            required: true,
        },
        date: { type: Date, required: true },
        endDate: { type: Date },
        venue: { type: String, required: true },
        onlineLink: { type: String },
        maxParticipants: { type: Number, required: true },
        deadline: { type: Date, required: true },
        visibility: {
            type: String,
            enum: ['public', 'college_only', 'invited'],
            default: 'public',
        },
        isPaid: { type: Boolean, default: false },
        ticketPrice: { type: Number, default: 0 },
        organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        collegeId: { type: Schema.Types.ObjectId, ref: 'College', default: null },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

EventSchema.index({ isActive: 1, date: 1 });
EventSchema.index({ organizerId: 1 });
EventSchema.index({ collegeId: 1 });

export default mongoose.model<IEvent>('Event', EventSchema, 'events');
