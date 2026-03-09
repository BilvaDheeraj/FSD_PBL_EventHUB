import { Router } from 'express';
import { registerForEvent, getMyRegistrations, cancelRegistration } from '../controllers/registrationController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/events/:id/register', authenticate, registerForEvent);
router.get('/my', authenticate, getMyRegistrations);
router.delete('/:id', authenticate, cancelRegistration);

export default router;
