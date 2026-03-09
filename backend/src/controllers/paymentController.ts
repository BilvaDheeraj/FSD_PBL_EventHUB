import { Response, NextFunction } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import mongoose from 'mongoose';
import Payment from '../models/Payment';
import Registration from '../models/Registration';
import Ticket from '../models/Ticket';
import Event from '../models/Event';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';
import { buildTicketQRData, generateQRCode } from '../services/qrService';
import { sendEmail, emailTemplates } from '../services/emailService';
import { format } from 'date-fns';

const getRazorpay = () => new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { registrationId } = req.body;
        console.log('[DEBUG] CreateOrder for registrationId:', registrationId);

        if (!registrationId) {
            console.log('[DEBUG] Missing registrationId');
            return next(createError(400, 'Registration ID is required'));
        }

        const reg = await Registration.findById(registrationId).populate('eventId').lean() as any;
        if (!reg) {
            console.log('[DEBUG] Registration not found in DB');
            return next(createError(404, 'Registration not found'));
        }
        
        console.log('[DEBUG] Found Registration, userId:', reg.userId, 'req.user.userId:', req.user!.userId);
        if (reg.userId.toString() !== req.user!.userId) {
            console.log('[DEBUG] Forbidden: User mismatch');
            return next(createError(403, 'Forbidden'));
        }
        
        if (!reg.eventId?.isPaid) {
            console.log('[DEBUG] Event is not paid, isPaid:', reg.eventId?.isPaid);
            return next(createError(400, 'Event is free'));
        }

        console.log('[DEBUG] Creating Razorpay order, amount:', reg.eventId.ticketPrice);
        const razorpay = getRazorpay();
        const keyId = process.env.RAZORPAY_KEY_ID || '';
        console.log(`[DEBUG] Using Razorpay Key: ${keyId.substring(0, 8)}...`);

        // Razorpay receipt has a 40 character limit. 
        // reg._id (24) + "_" + Date.now() (13) = 38 chars. 
        // Original "rcpt_" prefix pushed it over.
        const receipt = `r_${reg._id}_${Date.now()}`;
        
        let order;
        try {
            order = await razorpay.orders.create({
                amount: Math.round(reg.eventId.ticketPrice * 100),
                currency: 'INR',
                receipt,
            });
            console.log('[DEBUG] Razorpay order created:', order.id);
        } catch (rzpErr: any) {
            console.error('[CRITICAL] Razorpay Order Creation Failed:', JSON.stringify(rzpErr, null, 2));
            const errorMessage = rzpErr.error?.description || rzpErr.description || rzpErr.message || 'Payment provider error';
            return next(createError(400, `Razorpay: ${errorMessage}`));
        }

        let payment = await Payment.findOne({ registrationId: new mongoose.Types.ObjectId(registrationId) });
        if (payment) {
            console.log('[DEBUG] Updating existing payment record');
            payment = await Payment.findByIdAndUpdate(
                payment._id,
                { razorpayOrderId: order.id, receipt, amount: reg.eventId.ticketPrice },
                { new: true }
            );
        } else {
            console.log('[DEBUG] Creating new payment record');
            payment = await Payment.create({
                registrationId: new mongoose.Types.ObjectId(registrationId),
                amount: reg.eventId.ticketPrice,
                currency: 'INR',
                razorpayOrderId: order.id,
                receipt,
            });
        }

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (err) {
        console.error('[CRITICAL] createOrder Global Error:', err);
        next(err);
    }
};

export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = req.body;
        const secret = process.env.RAZORPAY_KEY_SECRET || '';
        const hmac = crypto.createHmac('sha256', secret);
        hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const digest = hmac.digest('hex');

        if (digest !== razorpay_signature) {
            return next(createError(400, 'Payment verification failed'));
        }

        await Payment.findOneAndUpdate(
            { registrationId: new mongoose.Types.ObjectId(registrationId) },
            { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, status: 'completed' }
        );

        const reg = await Registration.findById(registrationId)
            .populate('eventId')
            .populate('userId', 'name email')
            .lean() as any;

        const existingTicket = await Ticket.findOne({ registrationId: new mongoose.Types.ObjectId(registrationId) });

        if (reg && reg.status === 'going' && !existingTicket) {
            const qrData = buildTicketQRData(reg._id.toString(), reg.userId._id.toString(), reg.eventId._id.toString());
            const qrCodeDataUrl = await generateQRCode(qrData);
            await Ticket.create({
                registrationId: new mongoose.Types.ObjectId(registrationId),
                eventId: reg.eventId._id,
                userId: reg.userId._id,
                qrData,
            });
            await Registration.findByIdAndUpdate(reg._id, { qrCode: qrCodeDataUrl });
            if (reg.event && reg.user) {
                sendEmail(
                    reg.userId.email,
                    `Payment Confirmed & Ticket: ${reg.eventId.title}`,
                    emailTemplates.registrationConfirmation(
                        reg.userId.name,
                        reg.eventId.title,
                        format(reg.eventId.date, 'PPP p'),
                        qrCodeDataUrl
                    )
                );
            }
        }

        res.json({ message: 'Payment verified successfully' });
    } catch (err) {
        next(err);
    }
};

export const refundPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { paymentId } = req.params;
        const payment = await Payment.findById(paymentId)
            .populate({
                path: 'registrationId',
                populate: { path: 'eventId' },
            })
            .lean() as any;

        if (!payment) return next(createError(404, 'Payment not found'));
        const event = payment.registrationId?.eventId;
        if (event?.organizerId?.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Only organizer can refund'));
        }
        if (!payment.razorpayPaymentId) return next(createError(400, 'No payment to refund'));

        const razorpay = getRazorpay();
        await razorpay.payments.refund(payment.razorpayPaymentId, { amount: payment.amount * 100 });
        await Payment.findByIdAndUpdate(paymentId, { status: 'refunded' });

        res.json({ message: 'Refund initiated' });
    } catch (err) {
        next(err);
    }
};
