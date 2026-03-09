import mongoose, { Document, Schema } from 'mongoose';

export interface IAttendance extends Document {
    _id: mongoose.Types.ObjectId;
    ticketId: mongoose.Types.ObjectId;
    scannedById: mongoose.Types.ObjectId;
    scannedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
    {
        ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true, unique: true },
        scannedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        scannedAt: { type: Date, default: Date.now },
    },
    { timestamps: false }
);

export default mongoose.model<IAttendance>('Attendance', AttendanceSchema, 'attendance');
