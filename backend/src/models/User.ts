import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'admin' | 'organizer' | 'participant';

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password?: string;
    phone?: string;
    googleId?: string;
    avatar?: string;
    role: UserRole;
    collegeId?: mongoose.Types.ObjectId;
    refreshToken?: string;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String },
        phone: { type: String, unique: true, sparse: true },
        googleId: { type: String, unique: true, sparse: true },
        avatar: { type: String },
        role: { type: String, enum: ['admin', 'organizer', 'participant'], default: 'participant' },
        collegeId: { type: Schema.Types.ObjectId, ref: 'College', default: null },
        refreshToken: { type: String, default: null },
    },
    { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema, 'users');
