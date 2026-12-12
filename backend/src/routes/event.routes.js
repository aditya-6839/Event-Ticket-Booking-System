import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { create, list, search, update, remove } from '../controllers/event.controller.js';
import { book, addSeats } from '../controllers/booking.controller.js';
const router = Router();
router.use(authenticate);
router.get('/', list);
router.get('/search', search);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);
router.post('/:id/book', book);
router.post('/:id/add-seats', requireRole('admin'), addSeats);
export default router;
//# sourceMappingURL=event.routes.js.map