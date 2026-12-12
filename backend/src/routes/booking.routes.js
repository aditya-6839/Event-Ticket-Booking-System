import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { myBookings, cancel } from '../controllers/booking.controller.js';
const router = Router();
router.use(authenticate);
router.get('/me', myBookings);
router.post('/:id/cancel', cancel);
export default router;
//# sourceMappingURL=booking.routes.js.map