import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import Attendance from '../models/Attendance';
import Registration from '../models/Registration';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';
import { verifyTicketQRData } from '../services/qrService';

export const scanTicket = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const eventId = req.params.id;
        const { qrData } = req.body;
        const scannedById = req.user!.userId;

        if (!qrData) return next(createError(400, 'QR data is required'));

        // SECURITY: Verify HMAC signature — rejects any forged/tampered QR codes
        const parsed = verifyTicketQRData(qrData);
        if (!parsed) return next(createError(400, 'Invalid or tampered QR code'));

        if (parsed.eventId !== eventId) {
            return next(createError(400, 'This ticket is for a different event'));
        }

        const event = await Event.findById(eventId);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== scannedById && req.user!.role !== 'admin') {
            return next(createError(403, 'Only the event organizer or admin can scan tickets'));
        }

        const ticket = await Ticket.findById(parsed.ticketId)
            .populate({
                path: 'registrationId',
                populate: { path: 'userId', select: 'name email' },
            })
            .lean() as any;

        if (!ticket) return next(createError(404, 'Ticket not found'));
        if (ticket.eventId?.toString() !== eventId) return next(createError(400, 'Ticket does not belong to this event'));
        if (ticket.userId?.toString() !== parsed.userId) return next(createError(400, 'Ticket user mismatch'));

        const reg = await Registration.findById(ticket.registrationId?._id ?? ticket.registrationId);
        if (reg?.status !== 'going') return next(createError(400, 'Registration is not active'));

        if (ticket.isUsed) {
            const attendance = await Attendance.findOne({ ticketId: ticket._id }).lean();
            return res.status(409).json({
                success: false,
                message: 'Ticket already used',
                alreadyUsed: true,
                scannedAt: attendance?.scannedAt,
                attendee: {
                    name: ticket.registrationId?.userId?.name,
                    email: ticket.registrationId?.userId?.email,
                },
            });
        }

        await Ticket.findByIdAndUpdate(ticket._id, { isUsed: true });
        await Attendance.create({
            ticketId: ticket._id,
            scannedById: new mongoose.Types.ObjectId(scannedById),
        });

        res.json({
            success: true,
            message: 'Entry granted!',
            attendee: {
                name: ticket.registrationId?.userId?.name,
                email: ticket.registrationId?.userId?.email,
            },
        });
    } catch (err) {
        next(err);
    }
};
