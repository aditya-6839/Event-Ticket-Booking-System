import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { create, list, update, remove } from '../controllers/event.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', list);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

export default router;
