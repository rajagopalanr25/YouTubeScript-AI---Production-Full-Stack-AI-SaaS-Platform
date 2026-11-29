import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { ScriptService } from '../services/script.service';
import { ExportService } from '../services/export.service';
import { DataStore } from '../utils/dataStore';
import { generateScriptSchema, rewriteScriptSchema } from '../validators';

export class ScriptController {
  static async generate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = generateScriptSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }

      const user = req.user!;
      const result = await ScriptService.generateScript(parsed.data);

      // Save to database
      const createdScript = await DataStore.createScript({
        userId: user.firebaseUid,
        title: result.title,
        topic: parsed.data.topic,
        videoType: parsed.data.videoType || 'Educational',
        targetAudience: parsed.data.targetAudience || 'General audience',
        tone: parsed.data.tone || 'Conversational',
        language: parsed.data.language || 'English',
        duration: parsed.data.duration || '5 minutes',
        scriptFormat: parsed.data.scriptFormat || 'Talking head with B-roll',
        callToAction: parsed.data.callToAction || 'Subscribe and comment below',
        keywords: parsed.data.keywords || [],
        structurePreferences: parsed.data.structurePreferences,
        sections: result.sections,
        fullScript: result.fullScript,
        scenes: result.scenes,
        wordCount: result.wordCount,
        estimatedDurationMinutes: result.estimatedDurationMinutes,
        favorite: false,
        status: 'draft',
      });

      // Update user usage statistics
      const currentUsage = user.usage?.scriptsGeneratedThisMonth || 0;
      const totalGenerated = user.usage?.totalScriptsGenerated || 0;
      await DataStore.updateUser(user.firebaseUid, {
        usage: {
          ...user.usage,
          scriptsGeneratedThisMonth: currentUsage + 1,
          totalScriptsGenerated: totalGenerated + 1,
          lastResetDate: user.usage?.lastResetDate || new Date(),
          quotaLimit: user.usage?.quotaLimit || 5,
        },
      });

      // Log generation history
      await DataStore.recordHistory({
        userId: user.firebaseUid,
        toolType: 'script_generator',
        promptMetadata: parsed.data,
        output: { scriptId: createdScript._id, title: createdScript.title },
      });

      res.status(201).json({
        success: true,
        data: createdScript,
        message: 'Script generated and saved successfully.',
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async rewrite(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = rewriteScriptSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }

      const rewrittenText = await ScriptService.rewriteScript(parsed.data);

      res.status(200).json({
        success: true,
        data: { rewrittenText },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getScripts(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const { status, favorite, search } = req.query;

      const filter: any = {};
      if (status) filter.status = String(status);
      if (favorite !== undefined) filter.favorite = favorite === 'true';
      if (search) filter.search = String(search);

      const scripts = await DataStore.getScriptsByUser(user.firebaseUid, filter);

      res.status(200).json({
        success: true,
        data: scripts,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getScriptById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const script = await DataStore.getScriptById(id, user.firebaseUid);

      if (!script) {
        res.status(404).json({ success: false, message: 'Script not found.' });
        return;
      }

      res.status(200).json({ success: true, data: script });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateScript(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const updates = req.body;

      // Recalculate word count and duration if fullScript changed
      if (updates.fullScript) {
        const words = updates.fullScript.trim().split(/\s+/).filter(Boolean).length;
        updates.wordCount = words;
        updates.estimatedDurationMinutes = Math.max(1, Math.round((words / 140) * 10) / 10);
      }

      const updated = await DataStore.updateScript(id, user.firebaseUid, updates);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Script not found or access denied.' });
        return;
      }

      res.status(200).json({ success: true, data: updated, message: 'Script saved.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteScript(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const deleted = await DataStore.deleteScript(id, user.firebaseUid);

      if (!deleted) {
        res.status(404).json({ success: false, message: 'Script not found or already deleted.' });
        return;
      }

      res.status(200).json({ success: true, message: 'Script deleted successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async duplicateScript(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const original = await DataStore.getScriptById(id, user.firebaseUid);
      if (!original) {
        res.status(404).json({ success: false, message: 'Original script not found.' });
        return;
      }

      const copy = await DataStore.createScript({
        ...original,
        title: `${original.title} (Copy)`,
        favorite: false,
        status: 'draft',
      });

      res.status(201).json({ success: true, data: copy, message: 'Script duplicated successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleFavorite(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const script = await DataStore.getScriptById(id, user.firebaseUid);
      if (!script) {
        res.status(404).json({ success: false, message: 'Script not found.' });
        return;
      }

      const updated = await DataStore.updateScript(id, user.firebaseUid, {
        favorite: !script.favorite,
      });

      res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async exportScript(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const { format = 'txt', includeScenes = false, includeSeo = false } = req.body;
      const script = await DataStore.getScriptById(id, user.firebaseUid);

      if (!script) {
        res.status(404).json({ success: false, message: 'Script not found.' });
        return;
      }

      const safeFilename = script.title.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 40);

      if (format === 'txt') {
        const content = ExportService.exportToTxt(script, includeScenes, includeSeo);
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.txt"`);
        res.send(content);
        return;
      }

      if (format === 'markdown' || format === 'md') {
        const content = ExportService.exportToMarkdown(script, includeScenes, includeSeo);
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.md"`);
        res.send(content);
        return;
      }

      if (format === 'pdf') {
        const buffer = await ExportService.exportToPdfBuffer(script, includeScenes, includeSeo);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.pdf"`);
        res.send(buffer);
        return;
      }

      if (format === 'docx') {
        const buffer = await ExportService.exportToDocxBuffer(script, includeScenes, includeSeo);
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.docx"`);
        res.send(buffer);
        return;
      }

      res.status(400).json({ success: false, message: 'Unsupported export format. Use txt, md, pdf, or docx.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
