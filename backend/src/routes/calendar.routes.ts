import { Router } from 'express';
import { CalendarController } from '../controllers/calendar.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', CalendarController.getEvents);
router.post('/', CalendarController.createEvent);
router.put('/:id', CalendarController.updateEvent);
router.delete('/:id', CalendarController.deleteEvent);

export default router;
