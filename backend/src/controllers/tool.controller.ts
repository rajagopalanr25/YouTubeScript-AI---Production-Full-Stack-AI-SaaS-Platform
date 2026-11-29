import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { HookService } from '../services/hook.service';
import { TitleService } from '../services/title.service';
import { SeoService } from '../services/seo.service';
import { ThumbnailService } from '../services/thumbnail.service';
import { SceneService } from '../services/scene.service';
import { DataStore } from '../utils/dataStore';
import {
  generateHooksSchema,
  generateTitlesSchema,
  analyzeTitleSchema,
  generateSeoSchema,
  generateThumbnailsSchema,
  generateScenesSchema,
} from '../validators';

export class ToolController {
  // HOOKS
  static async generateHooks(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateHooksSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const hooks = await HookService.generateHooks(parsed.data);
      res.status(200).json({ success: true, data: hooks });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // TITLES
  static async generateTitles(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateTitlesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const titles = await TitleService.generateTitles(parsed.data);
      res.status(200).json({ success: true, data: titles });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async analyzeTitle(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = analyzeTitleSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const analysis = await TitleService.analyzeTitle(parsed.data);
      res.status(200).json({ success: true, data: analysis });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // SEO
  static async generateSeo(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateSeoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const seo = await SeoService.generateSeo(parsed.data);
      res.status(200).json({ success: true, data: seo });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // THUMBNAILS
  static async generateThumbnails(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateThumbnailsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const concepts = await ThumbnailService.generateThumbnailConcepts(parsed.data);
      res.status(200).json({ success: true, data: concepts });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // SCENE PLANNER
  static async generateScenes(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateScenesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }
      const scenes = await SceneService.generateScenePlan(parsed.data);
      res.status(200).json({ success: true, data: scenes });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
