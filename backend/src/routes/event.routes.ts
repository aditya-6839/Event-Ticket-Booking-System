import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { create, list, getById, search, update, remove } from '../controllers/event.controller.js';
import { book, addSeats } from '../controllers/booking.controller.js';

const router = Router();

router.get('/', list);
router.get('/search', search);
router.get('/:id', getById);

router.use(authenticate);

router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);
router.post('/:id/book', book);
router.post('/:id/add-seats', requireRole('admin'), addSeats);

export default router;
