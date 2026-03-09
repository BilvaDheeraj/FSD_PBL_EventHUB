import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Registration from '../models/Registration';
import Event from '../models/Event';
import InvitedCollege from '../models/InvitedCollege';
import Ticket from '../models/Ticket';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';
import { generateQRCode, buildTicketQRData } from '../services/qrService';
import { sendEmail, emailTemplates } from '../services/emailService';
import { format } from 'date-fns';

export const registerForEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;
        const eventId = req.params.id;
        console.log(`[DEBUG] Registering user ${userId} for event ${eventId}`);

        const event = await Event.findById(eventId).lean() as any;
        if (!event) {
            console.log('[DEBUG] Event not found');
            return next(createError(404, 'Event not found'));
        }
        if (new Date() > event.deadline) return next(createError(400, 'Registration deadline has passed'));

        const user = await User.findById(userId).lean() as any;
        if (!user) {
            console.log('[DEBUG] User not found');
            return next(createError(404, 'User not found'));
        }

        // Visibility check
        if (event.visibility === 'college_only' && event.collegeId?.toString() !== user.collegeId?.toString()) {
            return next(createError(403, "This event is restricted to students of the organizer's college"));
        }
        if (event.visibility === 'invited') {
            const invited = await InvitedCollege.findOne({
                eventId: new mongoose.Types.ObjectId(eventId),
                collegeId: user.collegeId,
            });
            if (!invited) return next(createError(403, 'Your college is not invited to this event'));
        }

        console.log('[DEBUG] Checking for existing registration');
        const existing = await Registration.findOne({
            userId: new mongoose.Types.ObjectId(userId),
            eventId: new mongoose.Types.ObjectId(eventId),
        });

        if (existing) {
            console.log('[DEBUG] Existing registration found');
            if (event.isPaid) {
                return res.status(200).json({ 
                    registration: { ...JSON.parse(JSON.stringify(existing)), id: existing._id.toString() }, 
                    status: existing.status 
                });
            }
            return next(createError(409, 'Already registered for this event'));
        }

        // Capacity check
        console.log('[DEBUG] Performing capacity check');
        const going = await Registration.countDocuments({ eventId, status: 'going' });
        const status = going >= event.maxParticipants ? 'waitlist' : 'going';

        console.log('[DEBUG] Creating registration doc');
        let registration = await Registration.create({
            userId: new mongoose.Types.ObjectId(userId),
            eventId: new mongoose.Types.ObjectId(eventId),
            status,
        });

        // Create ticket + QR for free events
        if (status === 'going' && !event.isPaid) {
            console.log('[DEBUG] Processing free event ticket');
            const qrData = buildTicketQRData(registration._id.toString(), userId, eventId);
            const qrCodeDataUrl = await generateQRCode(qrData);
            await Ticket.create({
                registrationId: registration._id,
                eventId: new mongoose.Types.ObjectId(eventId),
                userId: new mongoose.Types.ObjectId(userId),
                qrData,
            });
            const updated = await Registration.findByIdAndUpdate(
                registration._id,
                { qrCode: qrCodeDataUrl },
                { new: true }
            );
            if (updated) registration = updated;

            const dateStr = format(event.date, 'PPP p');
            sendEmail(
                user.email,
                `Registration Confirmed: ${event.title}`,
                emailTemplates.registrationConfirmation(user.name, event.title, dateStr, qrCodeDataUrl)
            );
        }

        console.log('[DEBUG] Returning success response');
        res.status(201).json({ 
            registration: { ...JSON.parse(JSON.stringify(registration)), id: registration._id.toString() }, 
            status 
        });
    } catch (err: any) {
        console.error('[CRITICAL] Registration error details:', err);
        next(err);
    }
};

export const getMyRegistrations = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;
        const regs = await Registration.find({ userId: new mongoose.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .populate({
                path: 'eventId',
                populate: [
                    { path: 'organizerId', select: 'name' },
                    { path: 'collegeId', select: 'name' },
                ],
            })
            .lean() as any[];

        // Attach ticket and payment info
        const Ticket = (await import('../models/Ticket')).default;
        const Payment = (await import('../models/Payment')).default;
        const enriched = await Promise.all(
            regs.map(async (r) => {
                const ticket = await Ticket.findOne({ registrationId: r._id }).lean();
                const payment = await Payment.findOne({ registrationId: r._id }).lean();
                return {
                    ...r,
                    id: r._id.toString(),
                    event: r.eventId,
                    ticket,
                    payment,
                };
            })
        );
        res.json(enriched);
    } catch (err) {
        next(err);
    }
};

export const cancelRegistration = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;
        const reg = await Registration.findById(id);
        if (!reg) return next(createError(404, 'Registration not found'));
        if (reg.userId.toString() !== userId) return next(createError(403, 'Not your registration'));
        if (reg.status === 'cancelled') return next(createError(400, 'Already cancelled'));

        await Registration.findByIdAndUpdate(id, { status: 'cancelled' });

        // Promote from waitlist
        const waitlisted = await Registration.findOne({
            eventId: reg.eventId,
            status: 'waitlist',
        }).sort({ createdAt: 1 });

        if (waitlisted) {
            const qrData = buildTicketQRData(
                waitlisted._id.toString(),
                waitlisted.userId.toString(),
                waitlisted.eventId.toString()
            );
            const qrCodeDataUrl = await generateQRCode(qrData);
            await Ticket.create({
                registrationId: waitlisted._id,
                eventId: waitlisted.eventId,
                userId: waitlisted.userId,
                qrData,
            });
            await Registration.findByIdAndUpdate(waitlisted._id, { status: 'going', qrCode: qrCodeDataUrl });
        }

        res.json({ message: 'Registration cancelled' });
    } catch (err) {
        next(err);
    }
};

export const cleanupRegistration = async (req: AuthRequest, res: Response, _next: NextFunction) => {
    try {
        const eventId = req.params.id;
        const userId = req.user!.userId;

        const registration = await Registration.findOne({
            userId: new mongoose.Types.ObjectId(userId),
            eventId: new mongoose.Types.ObjectId(eventId),
        });

        if (registration) {
            const Payment = (await import('../models/Payment')).default;
            const payment = await Payment.findOne({ registrationId: registration._id });
            const ticket = await Ticket.findOne({ registrationId: registration._id });
            if (!ticket && (!payment || payment.status !== 'completed')) {
                if (payment) await Payment.findByIdAndDelete(payment._id);
                await Registration.findByIdAndDelete(registration._id);
            }
        }

        res.json({ message: 'Cleanup complete' });
    } catch {
        res.json({ message: 'Cleanup complete' });
    }
};
