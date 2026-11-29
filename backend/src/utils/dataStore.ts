import { IUser, IScript, IContentIdea, ICalendarEvent, IGenerationHistory } from '../types';
import { UserModel } from '../models/User';
import { ScriptModel } from '../models/Script';
import { ContentIdeaModel } from '../models/ContentIdea';
import { CalendarEventModel } from '../models/CalendarEvent';
import { GenerationHistoryModel } from '../models/GenerationHistory';
import { isConnectedToDb } from '../config/db';

// Resilient memory cache when MongoDB is in standby
class MemoryDataStore {
  users: Map<string, IUser> = new Map();
  scripts: Map<string, IScript> = new Map();
  ideas: Map<string, IContentIdea> = new Map();
  calendar: Map<string, ICalendarEvent> = new Map();
  history: IGenerationHistory[] = [];

  constructor() {
    // Seed default developer user
    const devUser: IUser = {
      _id: 'user_dev_default',
      firebaseUid: 'dev_user_123',
      name: 'Alex Rivera',
      email: 'alex@youtubescript.ai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      plan: 'creator',
      preferences: {
        defaultLanguage: 'English',
        defaultTone: 'Engaging & Conversational',
        defaultDuration: '5-8 minutes',
        defaultFormat: 'Talking head with B-roll',
        theme: 'dark',
      },
      usage: {
        scriptsGeneratedThisMonth: 3,
        totalScriptsGenerated: 14,
        lastResetDate: new Date(),
        quotaLimit: 50,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(devUser.firebaseUid, devUser);
  }
}

export const memoryStore = new MemoryDataStore();

export class DataStore {
  // USER METHODS
  static async getOrCreateUser(firebaseUid: string, email: string, name: string): Promise<IUser> {
    if (isConnectedToDb) {
      let user = await UserModel.findOne({ firebaseUid });
      if (!user) {
        user = await UserModel.create({
          firebaseUid,
          email,
          name: name || email.split('@')[0],
          plan: 'free',
          preferences: {
            defaultLanguage: 'English',
            defaultTone: 'Conversational',
            defaultDuration: '5 minutes',
            defaultFormat: 'Talking head with B-roll',
            theme: 'dark',
          },
          usage: {
            scriptsGeneratedThisMonth: 0,
            totalScriptsGenerated: 0,
            lastResetDate: new Date(),
            quotaLimit: 5,
          },
        });
      }
      return user.toObject() as unknown as IUser;
    } else {
      let user = memoryStore.users.get(firebaseUid);
      if (!user) {
        user = {
          _id: `mem_user_${Date.now()}`,
          firebaseUid,
          email,
          name: name || email.split('@')[0],
          plan: 'free',
          preferences: {
            defaultLanguage: 'English',
            defaultTone: 'Conversational',
            defaultDuration: '5 minutes',
            defaultFormat: 'Talking head with B-roll',
            theme: 'dark',
          },
          usage: {
            scriptsGeneratedThisMonth: 0,
            totalScriptsGenerated: 0,
            lastResetDate: new Date(),
            quotaLimit: 5,
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memoryStore.users.set(firebaseUid, user);
      }
      return user;
    }
  }

  static async updateUser(firebaseUid: string, updates: Partial<IUser>): Promise<IUser | null> {
    if (isConnectedToDb) {
      const updated = await UserModel.findOneAndUpdate({ firebaseUid }, { $set: updates }, { new: true });
      return updated ? (updated.toObject() as unknown as IUser) : null;
    } else {
      const user = memoryStore.users.get(firebaseUid);
      if (!user) return null;
      const updatedUser = { ...user, ...updates, updatedAt: new Date() };
      memoryStore.users.set(firebaseUid, updatedUser);
      return updatedUser;
    }
  }

  // SCRIPT METHODS
  static async createScript(scriptData: Omit<IScript, '_id' | 'createdAt' | 'updatedAt'>): Promise<IScript> {
    if (isConnectedToDb) {
      const created = await ScriptModel.create(scriptData);
      return created.toObject() as unknown as IScript;
    } else {
      const id = `script_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const newScript: IScript = {
        ...scriptData,
        _id: id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryStore.scripts.set(id, newScript);
      return newScript;
    }
  }

  static async getScriptsByUser(userId: string, filter?: { status?: string; favorite?: boolean; search?: string }): Promise<IScript[]> {
    if (isConnectedToDb) {
      const query: any = { userId };
      if (filter?.status && filter.status !== 'all') query.status = filter.status;
      if (filter?.favorite !== undefined) query.favorite = filter.favorite;
      if (filter?.search) {
        query.$or = [
          { title: { $regex: filter.search, $options: 'i' } },
          { topic: { $regex: filter.search, $options: 'i' } },
        ];
      }
      const list = await ScriptModel.find(query).sort({ createdAt: -1 });
      return list.map(item => item.toObject() as unknown as IScript);
    } else {
      let all = Array.from(memoryStore.scripts.values()).filter(s => s.userId === userId);
      if (filter?.status && filter.status !== 'all') {
        all = all.filter(s => s.status === filter.status);
      }
      if (filter?.favorite !== undefined) {
        all = all.filter(s => s.favorite === filter.favorite);
      }
      if (filter?.search) {
        const s = filter.search.toLowerCase();
        all = all.filter(item => item.title.toLowerCase().includes(s) || item.topic.toLowerCase().includes(s));
      }
      return all.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }
  }

  static async getScriptById(id: string, userId: string): Promise<IScript | null> {
    if (isConnectedToDb) {
      const doc = await ScriptModel.findOne({ _id: id, userId });
      return doc ? (doc.toObject() as unknown as IScript) : null;
    } else {
      const script = memoryStore.scripts.get(id);
      if (script && script.userId === userId) return script;
      return null;
    }
  }

  static async updateScript(id: string, userId: string, updates: Partial<IScript>): Promise<IScript | null> {
    if (isConnectedToDb) {
      const updated = await ScriptModel.findOneAndUpdate({ _id: id, userId }, { $set: updates }, { new: true });
      return updated ? (updated.toObject() as unknown as IScript) : null;
    } else {
      const script = memoryStore.scripts.get(id);
      if (!script || script.userId !== userId) return null;
      const updatedScript = { ...script, ...updates, updatedAt: new Date() };
      memoryStore.scripts.set(id, updatedScript);
      return updatedScript;
    }
  }

  static async deleteScript(id: string, userId: string): Promise<boolean> {
    if (isConnectedToDb) {
      const res = await ScriptModel.deleteOne({ _id: id, userId });
      return (res.deletedCount || 0) > 0;
    } else {
      const script = memoryStore.scripts.get(id);
      if (script && script.userId === userId) {
        memoryStore.scripts.delete(id);
        return true;
      }
      return false;
    }
  }

  // CONTENT IDEAS METHODS
  static async createIdea(ideaData: Omit<IContentIdea, '_id' | 'createdAt' | 'updatedAt'>): Promise<IContentIdea> {
    if (isConnectedToDb) {
      const created = await ContentIdeaModel.create(ideaData);
      return created.toObject() as unknown as IContentIdea;
    } else {
      const id = `idea_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const idea: IContentIdea = {
        ...ideaData,
        _id: id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryStore.ideas.set(id, idea);
      return idea;
    }
  }

  static async getIdeasByUser(userId: string): Promise<IContentIdea[]> {
    if (isConnectedToDb) {
      const list = await ContentIdeaModel.find({ userId }).sort({ createdAt: -1 });
      return list.map(d => d.toObject() as unknown as IContentIdea);
    } else {
      return Array.from(memoryStore.ideas.values())
        .filter(i => i.userId === userId)
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }
  }

  static async updateIdea(id: string, userId: string, updates: Partial<IContentIdea>): Promise<IContentIdea | null> {
    if (isConnectedToDb) {
      const doc = await ContentIdeaModel.findOneAndUpdate({ _id: id, userId }, { $set: updates }, { new: true });
      return doc ? (doc.toObject() as unknown as IContentIdea) : null;
    } else {
      const idea = memoryStore.ideas.get(id);
      if (!idea || idea.userId !== userId) return null;
      const updated = { ...idea, ...updates, updatedAt: new Date() };
      memoryStore.ideas.set(id, updated);
      return updated;
    }
  }

  static async deleteIdea(id: string, userId: string): Promise<boolean> {
    if (isConnectedToDb) {
      const res = await ContentIdeaModel.deleteOne({ _id: id, userId });
      return (res.deletedCount || 0) > 0;
    } else {
      const idea = memoryStore.ideas.get(id);
      if (idea && idea.userId === userId) {
        memoryStore.ideas.delete(id);
        return true;
      }
      return false;
    }
  }

  // CALENDAR METHODS
  static async createCalendarEvent(eventData: Omit<ICalendarEvent, '_id' | 'createdAt' | 'updatedAt'>): Promise<ICalendarEvent> {
    if (isConnectedToDb) {
      const created = await CalendarEventModel.create(eventData);
      return created.toObject() as unknown as ICalendarEvent;
    } else {
      const id = `cal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const calEvent: ICalendarEvent = {
        ...eventData,
        _id: id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryStore.calendar.set(id, calEvent);
      return calEvent;
    }
  }

  static async getCalendarEvents(userId: string): Promise<ICalendarEvent[]> {
    if (isConnectedToDb) {
      const list = await CalendarEventModel.find({ userId }).sort({ date: 1 });
      return list.map(d => d.toObject() as unknown as ICalendarEvent);
    } else {
      return Array.from(memoryStore.calendar.values())
        .filter(c => c.userId === userId)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }
  }

  static async updateCalendarEvent(id: string, userId: string, updates: Partial<ICalendarEvent>): Promise<ICalendarEvent | null> {
    if (isConnectedToDb) {
      const doc = await CalendarEventModel.findOneAndUpdate({ _id: id, userId }, { $set: updates }, { new: true });
      return doc ? (doc.toObject() as unknown as ICalendarEvent) : null;
    } else {
      const ev = memoryStore.calendar.get(id);
      if (!ev || ev.userId !== userId) return null;
      const updated = { ...ev, ...updates, updatedAt: new Date() };
      memoryStore.calendar.set(id, updated);
      return updated;
    }
  }

  static async deleteCalendarEvent(id: string, userId: string): Promise<boolean> {
    if (isConnectedToDb) {
      const res = await CalendarEventModel.deleteOne({ _id: id, userId });
      return (res.deletedCount || 0) > 0;
    } else {
      const ev = memoryStore.calendar.get(id);
      if (ev && ev.userId === userId) {
        memoryStore.calendar.delete(id);
        return true;
      }
      return false;
    }
  }

  // GENERATION HISTORY
  static async recordHistory(item: Omit<IGenerationHistory, '_id' | 'createdAt'>): Promise<void> {
    if (isConnectedToDb) {
      await GenerationHistoryModel.create(item);
    } else {
      memoryStore.history.push({
        ...item,
        _id: `hist_${Date.now()}`,
        createdAt: new Date(),
      });
    }
  }
}
