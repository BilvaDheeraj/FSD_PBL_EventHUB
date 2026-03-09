import { Router } from 'express';
import { getAdminAnalytics, adminListEvents, adminDeleteEvent, adminListUsers } from '../controllers/miscControllers';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Apply auth + role guard to all admin routes
router.use(authenticate);
router.use(requireRole('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/events', adminListEvents);
router.delete('/events/:id', adminDeleteEvent);
router.get('/users', adminListUsers);

export default router;
