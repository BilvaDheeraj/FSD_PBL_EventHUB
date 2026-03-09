import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    await transporter.sendMail({
      from: `"EventHub" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error}`);
    // Non-blocking — don't throw, just log
  }
};

export const emailTemplates = {
  registrationConfirmation: (userName: string, eventTitle: string, eventDate: string, qrCodeDataUrl: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Registration Confirmed!</h1>
      </div>
      <div style="background: #f9fafb; padding: 32px; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; color: #374151;">Hi <strong>${userName}</strong>,</p>
        <p style="font-size: 16px; color: #374151;">
          You're registered for <strong>${eventTitle}</strong> on <strong>${eventDate}</strong>.
        </p>
        <div style="background: white; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0; border: 1px solid #e5e7eb;">
          <p style="font-size: 14px; color: #6b7280; margin-top: 0;">Your QR Ticket</p>
          <img src="${qrCodeDataUrl}" alt="QR Code" style="width: 180px; height: 180px;" />
          <p style="font-size: 12px; color: #9ca3af;">Show this at the event entry</p>
        </div>
        <p style="font-size: 14px; color: #6b7280;">See you there! — EventHub Team</p>
      </div>
    </div>
  `,

  eventReminder: (userName: string, eventTitle: string, eventDate: string, eventUrl: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0;">⏰ Event Reminder</h1>
      </div>
      <div style="background: #f9fafb; padding: 32px; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; color: #374151;">Hi <strong>${userName}</strong>,</p>
        <p style="font-size: 16px; color: #374151;">
          Just a reminder — <strong>${eventTitle}</strong> is happening soon on <strong>${eventDate}</strong>.
        </p>
        <a href="${eventUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">View Event</a>
      </div>
    </div>
  `,
};
