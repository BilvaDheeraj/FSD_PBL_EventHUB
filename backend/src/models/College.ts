import mongoose, { Document, Schema } from 'mongoose';

export interface ICollege extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    domain?: string;
    logoUrl?: string;
    city?: string;
    createdAt: Date;
}

const CollegeSchema = new Schema<ICollege>(
    {
        name: { type: String, required: true },
        domain: { type: String, unique: true, sparse: true },
        logoUrl: { type: String },
        city: { type: String },
    },
    { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

export default mongoose.model<ICollege>('College', CollegeSchema, 'colleges');
