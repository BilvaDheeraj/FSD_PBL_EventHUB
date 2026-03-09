import mongoose, { Document, Schema } from 'mongoose';

export interface IInvitedCollege extends Document {
    _id: mongoose.Types.ObjectId;
    eventId: mongoose.Types.ObjectId;
    collegeId: mongoose.Types.ObjectId;
}

const InvitedCollegeSchema = new Schema<IInvitedCollege>(
    {
        eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
        collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true },
    },
    { timestamps: false }
);

InvitedCollegeSchema.index({ eventId: 1, collegeId: 1 }, { unique: true });

export default mongoose.model<IInvitedCollege>('InvitedCollege', InvitedCollegeSchema, 'invited_colleges');
