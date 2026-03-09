import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { createError } from '../middleware/errorHandler';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { sendEmail } from '../services/emailService';

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; expires: number; attempts: number }>();

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const sendPhoneOTP = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { phone, email } = req.body;
        if (!phone) return next(createError(400, 'Phone number is required'));

        const normalizedPhone = phone.replace(/[^0-9+]/g, '');
        if (normalizedPhone.length < 10) return next(createError(400, 'Invalid phone number'));

        const otp = generateOTP();
        const expires = Date.now() + 10 * 60 * 1000;

        otpStore.set(normalizedPhone, { otp, expires, attempts: 0 });

        if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
            const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
            await twilio.messages.create({
                body: `Your EventHub OTP is: ${otp}. Valid for 10 minutes.`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: normalizedPhone,
            });
        } else if (email) {
            sendEmail(
                email,
                'Your EventHub OTP Code',
                `<div style="font-family:Inter,sans-serif;max-width:400px;margin:0 auto;padding:32px;border-radius:16px;border:1px solid #e5e7eb">
                    <h2 style="margin:0 0 8px;font-size:24px;font-weight:800">Your OTP Code</h2>
                    <p style="color:#6b7280;margin:0 0 24px">Enter this code to verify your phone number</p>
                    <div style="background:linear-gradient(135deg,#7c3aed,#4f46e5);border-radius:12px;padding:24px;text-align:center">
                        <span style="font-size:48px;font-weight:900;color:white;letter-spacing:8px">${otp}</span>
                    </div>
                    <p style="color:#9ca3af;font-size:12px;margin-top:16px">Valid for 10 minutes. Do not share this code with anyone.</p>
                </div>`
            );
        } else {
            console.log(`\n📱 [DEV] OTP for ${normalizedPhone}: ${otp}\n`);
        }

        res.json({ message: 'OTP sent successfully', dev: !process.env.TWILIO_ACCOUNT_SID ? otp : undefined });
    } catch (err) {
        next(err);
    }
};

export const verifyPhoneOTP = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { phone, otp, name, collegeId } = req.body;
        if (!phone || !otp) return next(createError(400, 'Phone and OTP are required'));

        const normalizedPhone = phone.replace(/[^0-9+]/g, '');
        const stored = otpStore.get(normalizedPhone);

        if (!stored) return next(createError(400, 'OTP not found. Please request a new one.'));
        if (Date.now() > stored.expires) { otpStore.delete(normalizedPhone); return next(createError(400, 'OTP has expired')); }

        stored.attempts++;
        if (stored.attempts > 5) { otpStore.delete(normalizedPhone); return next(createError(429, 'Too many attempts. Request a new OTP.')); }
        if (stored.otp !== otp) return next(createError(400, 'Invalid OTP'));

        otpStore.delete(normalizedPhone);

        // Find or create user by phone number
        let user = await User.findOne({ phone: normalizedPhone });
        if (!user) {
            if (!name) return next(createError(400, 'Name is required for new users'));
            const emailPlaceholder = `phone_${Buffer.from(normalizedPhone).toString('base64').replace(/[^a-z0-9]/gi, '')}@phone.eventhub.local`;
            user = await User.create({
                phone: normalizedPhone,
                name,
                email: emailPlaceholder,
                role: 'participant',
                collegeId: collegeId || null,
                password: '',
            });
        }

        const access = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
        const refresh = signRefreshToken({ userId: user._id.toString(), role: user.role, email: user.email });

        res.json({
            access,
            refresh,
            user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role, phone: user.phone },
        });
    } catch (err) {
        next(err);
    }
};
