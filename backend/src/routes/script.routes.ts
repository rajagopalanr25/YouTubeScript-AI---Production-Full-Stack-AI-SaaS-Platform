import { Router } from 'express';
import { ScriptController } from '../controllers/script.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { quotaMiddleware } from '../middleware/quota.middleware';
import { aiGenerationRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.use(authMiddleware);

router.post('/generate', aiGenerationRateLimiter, quotaMiddleware, ScriptController.generate);
router.post('/rewrite', aiGenerationRateLimiter, ScriptController.rewrite);
router.get('/', ScriptController.getScripts);
router.get('/:id', ScriptController.getScriptById);
router.put('/:id', ScriptController.updateScript);
router.delete('/:id', ScriptController.deleteScript);
router.post('/:id/duplicate', ScriptController.duplicateScript);
router.patch('/:id/favorite', ScriptController.toggleFavorite);
router.post('/:id/export', ScriptController.exportScript);

export default router;
