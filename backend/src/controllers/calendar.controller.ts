import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { DataStore } from '../utils/dataStore';
import { calendarEventSchema } from '../validators';

export class CalendarController {
  static async getEvents(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const events = await DataStore.getCalendarEvents(user.firebaseUid);
      res.status(200).json({ success: true, data: events });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async createEvent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsed = calendarEventSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, errors: parsed.error.format() });
        return;
      }

      const user = req.user!;
      const created = await DataStore.createCalendarEvent({
        userId: user.firebaseUid,
        title: parsed.data.title,
        date: new Date(parsed.data.date),
        status: parsed.data.status,
        notes: parsed.data.notes || '',
        scriptId: parsed.data.scriptId,
      });

      res.status(201).json({ success: true, data: created });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateEvent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const updates = { ...req.body };
      if (updates.date) updates.date = new Date(updates.date);

      const updated = await DataStore.updateCalendarEvent(id, user.firebaseUid, updates);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteEvent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      const id = String(req.params.id);
      const deleted = await DataStore.deleteCalendarEvent(id, user.firebaseUid);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      res.status(200).json({ success: true, message: 'Calendar event removed.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
