import { Router } from 'express';
import { listEvents, getEvent, createEvent, updateEvent, deleteEvent, getAttendees, exportCSV, generateAIDescription } from '../controllers/eventController';
import { registerForEvent, cleanupRegistration } from '../controllers/registrationController';
import { scanTicket } from '../controllers/scanController';
import { authenticate, optionalAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', optionalAuth, listEvents);
router.get('/:slug', getEvent);
router.post('/', authenticate, requireRole('organizer', 'admin'), createEvent);
router.post('/ai-description', authenticate, requireRole('organizer', 'admin'), generateAIDescription);
router.post('/:id/register', authenticate, registerForEvent);
router.delete('/:id/register/cleanup', authenticate, cleanupRegistration);
router.post('/:id/scan', authenticate, requireRole('organizer', 'admin'), scanTicket);   // ← QR check-in


router.patch('/:id', authenticate, requireRole('organizer', 'admin'), updateEvent);
router.delete('/:id', authenticate, requireRole('organizer', 'admin'), deleteEvent);
router.get('/:id/attendees', authenticate, requireRole('organizer', 'admin'), getAttendees);
router.get('/:id/export', authenticate, requireRole('organizer', 'admin'), exportCSV);

export default router;
