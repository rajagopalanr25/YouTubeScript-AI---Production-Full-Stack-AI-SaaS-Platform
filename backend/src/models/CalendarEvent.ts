import mongoose, { Schema, Document } from 'mongoose';
import { ICalendarEvent } from '../types';

export interface ICalendarEventDocument extends Omit<ICalendarEvent, '_id'>, Document {}

const CalendarEventSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    scriptId: { type: Schema.Types.ObjectId, ref: 'Script', required: false },
    title: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: [
        'Idea',
        'Planning',
        'Scripted',
        'Recording',
        'Editing',
        'Ready to publish',
        'Published',
      ],
      default: 'Idea',
      index: true,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

CalendarEventSchema.index({ userId: 1, date: 1 });

export const CalendarEventModel = mongoose.model<ICalendarEventDocument>(
  'CalendarEvent',
  CalendarEventSchema
);
