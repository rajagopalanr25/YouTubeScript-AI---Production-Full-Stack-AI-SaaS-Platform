import { Router } from 'express';
import { ToolController } from '../controllers/tool.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { aiGenerationRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.use(authMiddleware);

// Hooks
router.post('/hooks/generate', aiGenerationRateLimiter, ToolController.generateHooks);

// Titles
router.post('/titles/generate', aiGenerationRateLimiter, ToolController.generateTitles);
router.post('/titles/analyze', aiGenerationRateLimiter, ToolController.analyzeTitle);

// SEO
router.post('/seo/generate', aiGenerationRateLimiter, ToolController.generateSeo);

// Thumbnails
router.post('/thumbnails/generate', aiGenerationRateLimiter, ToolController.generateThumbnails);

// Scenes
router.post('/scenes/generate', aiGenerationRateLimiter, ToolController.generateScenes);

export default router;
