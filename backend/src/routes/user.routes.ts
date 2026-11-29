import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/me', UserController.getMe);
router.put('/preferences', UserController.updatePreferences);
router.get('/usage', UserController.getUsage);
router.post('/plan', UserController.updatePlan);
router.delete('/account', UserController.deleteAccount);

export default router;
