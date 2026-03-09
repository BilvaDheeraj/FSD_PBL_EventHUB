import { Router } from 'express';
import { getTicket, scanQR, getAttendance } from '../controllers/ticketController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/:registrationId', authenticate, getTicket);
router.post('/scan', authenticate, requireRole('organizer', 'admin'), scanQR);
router.get('/event/:eventId', authenticate, requireRole('organizer', 'admin'), getAttendance);

export default router;
