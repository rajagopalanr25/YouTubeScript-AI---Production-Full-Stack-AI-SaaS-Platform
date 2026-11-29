import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdeaService } from '../services/idea.service';
import { DataStore } from '../utils/dataStore';
import { generateIdeasSchema } from '../validators';

export class IdeaController {
  static async generate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateIdeasSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }

      const user = req.user!;
      const ideas = await IdeaService.generateIdeas(parsed.data);

      // Automatically persist to the user's idea library
      const savedIdeas = [];
      for (const item of ideas) {
        const created = await DataStore.createIdea({
          userId: user.firebaseUid,
          topic: item.topic || 'Video Concept',
          suggestedTitle: item.suggestedTitle || 'New Video Title',
          angle: item.angle || 'Engaging angle',
          targetAudience: item.targetAudience || 'General',
          contentFormat: item.contentFormat || 'Tutorial',
          hookIdea: item.hookIdea || 'Curiosity hook',
          difficulty: item.difficulty || 'Beginner',
          estimatedDuration: item.estimatedDuration || '8-10 mins',
          favorite: false,
          status: 'idea',
        });
        savedIdeas.push(created);
      }

      res.status(201).json({ success: true, data: savedIdeas });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getIdeas(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const ideas = await DataStore.getIdeasByUser(user.firebaseUid);
      res.status(200).json({ success: true, data: ideas });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateIdea(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const updated = await DataStore.updateIdea(id, user.firebaseUid, req.body);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Idea not found.' });
        return;
      }
      res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteIdea(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const deleted = await DataStore.deleteIdea(id, user.firebaseUid);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Idea not found.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Idea removed from library.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleFavorite(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const ideas = await DataStore.getIdeasByUser(user.firebaseUid);
      const idea = ideas.find(i => String(i._id) === id);
      if (!idea) {
        res.status(404).json({ success: false, message: 'Idea not found.' });
        return;
      }
      const updated = await DataStore.updateIdea(id, user.firebaseUid, {
        favorite: !idea.favorite,
      });
      res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
