import QRCode from 'qrcode';
import crypto from 'crypto';
import { logger } from '../utils/logger';

export const generateQRCode = async (data: string): Promise<string> => {
    try {
        const qrDataUrl = await QRCode.toDataURL(data, {
            width: 300,
            margin: 2,
            color: { dark: '#1f2937', light: '#ffffff' },
        });
        return qrDataUrl;
    } catch (error) {
        logger.error('QR code generation failed:', error);
        throw new Error('Failed to generate QR code');
    }
};

export const buildTicketQRData = (ticketId: string, userId: string, eventId: string): string => {
    const payload = { ticketId, userId, eventId, ts: Date.now() };
    const secret = process.env.JWT_ACCESS_SECRET || 'fallback-secret';
    const sig = crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex').slice(0, 16);
    return JSON.stringify({ ...payload, sig });
};

export const verifyTicketQRData = (qrData: string): { ticketId: string; userId: string; eventId: string; ts: number } | null => {
    try {
        const { sig, ...payload } = JSON.parse(qrData);
        const secret = process.env.JWT_ACCESS_SECRET || 'fallback-secret';
        const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex').slice(0, 16);
        if (sig !== expected) return null; // Signature mismatch — forged QR
        return payload;
    } catch {
        return null;
    }
};
