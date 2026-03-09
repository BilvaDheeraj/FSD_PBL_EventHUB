import { Router } from 'express';
import { createOrder, verifyPayment, refundPayment } from '../controllers/paymentController';
import { authenticate, requireRole } from '../middleware/authMiddleware';
import { paymentRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/create-order', authenticate, paymentRateLimiter, createOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/refund/:paymentId', authenticate, requireRole('organizer', 'admin'), refundPayment);

export default router;
