import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Registration from '../models/Registration';
import Ticket from '../models/Ticket';
import Attendance from '../models/Attendance';
import Event from '../models/Event';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';
import { verifyTicketQRData } from '../services/qrService';

export const getTicket = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const reg = await Registration.findById(req.params.registrationId)
            .populate('eventId', 'title date venue slug')
            .populate('userId', 'name email')
            .lean() as any;
        if (!reg) return next(createError(404, 'Registration not found'));
        if (reg.userId?._id?.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Forbidden'));
        }
        const ticket = await Ticket.findOne({ registrationId: reg._id }).lean();
        res.json({ ...reg, id: reg._id.toString(), ticket });
    } catch (err) {
        next(err);
    }
};

export const scanQR = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { qrData } = req.body;
        let parsed: { ticketId: string; userId: string; eventId: string };
        try {
            parsed = JSON.parse(qrData);
        } catch {
            return next(createError(400, 'Invalid QR data'));
        }

        const ticket = await Ticket.findById(parsed.ticketId)
            .populate({
                path: 'registrationId',
                populate: { path: 'userId', select: 'name email' },
            })
            .populate('eventId')
            .lean() as any;
        if (!ticket) return next(createError(404, 'Ticket not found'));
        if (ticket.eventId?._id?.toString() !== parsed.eventId) return next(createError(400, 'QR mismatch'));

        if (ticket.eventId?.organizerId?.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Not the event organizer'));
        }
        if (ticket.isUsed) return res.json({ alreadyScanned: true, ticket });

        await Ticket.findByIdAndUpdate(ticket._id, { isUsed: true });
        const attendance = await Attendance.create({
            ticketId: ticket._id,
            scannedById: new mongoose.Types.ObjectId(req.user!.userId),
        });
        res.json({ success: true, attendee: ticket.registrationId?.userId, attendance });
    } catch (err) {
        next(err);
    }
};

export const getAttendance = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { eventId } = req.params;
        const event = await Event.findById(eventId);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Forbidden'));
        }

        // Get all ticket IDs for this event
        const tickets = await Ticket.find({ eventId: new mongoose.Types.ObjectId(eventId) }).select('_id').lean();
        const ticketIds = tickets.map(t => t._id);

        const attendance = await Attendance.find({ ticketId: { $in: ticketIds } })
            .sort({ scannedAt: 1 })
            .populate({
                path: 'ticketId',
                populate: {
                    path: 'registrationId',
                    populate: { path: 'userId', select: 'name email' },
                },
            })
            .lean();
        res.json(attendance);
    } catch (err) {
        next(err);
    }
};
