import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { DataStore, memoryStore } from '../utils/dataStore';
import { ENV } from '../config/env';

export class UserController {
  static async getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      res.status(200).json({ success: true, data: req.user });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updatePreferences(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const { preferences, name } = req.body;

      const updates: any = {};
      if (name) updates.name = name;
      if (preferences) {
        updates.preferences = {
          ...user.preferences,
          ...preferences,
        };
      }

      const updated = await DataStore.updateUser(user.firebaseUid, updates);
      res.status(200).json({ success: true, data: updated, message: 'Preferences updated.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getUsage(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const plan = user.plan || 'free';
      const quotaMap = {
        free: ENV.QUOTA.FREE,
        creator: ENV.QUOTA.CREATOR,
        pro: ENV.QUOTA.PRO,
      };

      const limit = quotaMap[plan];
      const used = user.usage?.scriptsGeneratedThisMonth || 0;
      const remaining = Math.max(0, limit - used);

      res.status(200).json({
        success: true,
        data: {
          plan,
          quotaLimit: limit,
          usedThisMonth: used,
          remainingThisMonth: remaining,
          totalAllTime: user.usage?.totalScriptsGenerated || 0,
          resetDate: user.usage?.lastResetDate,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updatePlan(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const { plan } = req.body;
      if (!['free', 'creator', 'pro'].includes(plan)) {
        res.status(400).json({ success: false, message: 'Invalid plan selected.' });
        return;
      }

      const quotaMap = {
        free: ENV.QUOTA.FREE,
        creator: ENV.QUOTA.CREATOR,
        pro: ENV.QUOTA.PRO,
      };

      const updated = await DataStore.updateUser(user.firebaseUid, {
        plan,
        usage: {
          ...user.usage,
          quotaLimit: quotaMap[plan as 'free' | 'creator' | 'pro'],
        },
      });

      res.status(200).json({
        success: true,
        data: updated,
        message: `Plan updated to ${plan.toUpperCase()} (Demo subscription mode active).`,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteAccount(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      // Delete user's scripts, ideas, calendar
      const scripts = await DataStore.getScriptsByUser(user.firebaseUid);
      for (const s of scripts) {
        if (s._id) await DataStore.deleteScript(s._id, user.firebaseUid);
      }
      const ideas = await DataStore.getIdeasByUser(user.firebaseUid);
      for (const i of ideas) {
        if (i._id) await DataStore.deleteIdea(i._id, user.firebaseUid);
      }
      const cal = await DataStore.getCalendarEvents(user.firebaseUid);
      for (const c of cal) {
        if (c._id) await DataStore.deleteCalendarEvent(c._id, user.firebaseUid);
      }
      memoryStore.users.delete(user.firebaseUid);

      res.status(200).json({
        success: true,
        message: 'Account and associated data deleted securely.',
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
