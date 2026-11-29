import { Router } from 'express';
import { IdeaController } from '../controllers/idea.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { aiGenerationRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.use(authMiddleware);

router.post('/generate', aiGenerationRateLimiter, IdeaController.generate);
router.get('/', IdeaController.getIdeas);
router.put('/:id', IdeaController.updateIdea);
router.delete('/:id', IdeaController.deleteIdea);
router.patch('/:id/favorite', IdeaController.toggleFavorite);

export default router;
