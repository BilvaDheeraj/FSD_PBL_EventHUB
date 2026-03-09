import { Router } from 'express';
import { listColleges, createCollege, updateCollege } from '../controllers/miscControllers';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', listColleges);
router.post('/', authenticate, requireRole('admin'), createCollege);
router.patch('/:id', authenticate, requireRole('admin'), updateCollege);

export default router;
