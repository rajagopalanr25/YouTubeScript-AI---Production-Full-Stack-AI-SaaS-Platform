import mongoose, { Schema, Document } from 'mongoose';
import { IContentIdea } from '../types';

export interface IContentIdeaDocument extends Omit<IContentIdea, '_id'>, Document {}

const ContentIdeaSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    topic: { type: String, required: true },
    suggestedTitle: { type: String, required: true },
    angle: { type: String, required: true },
    targetAudience: { type: String, default: 'General' },
    contentFormat: { type: String, default: 'Tutorial' },
    hookIdea: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedDuration: { type: String, default: '8-10 mins' },
    favorite: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['idea', 'planned', 'scripted', 'published'],
      default: 'idea',
      index: true,
    },
  },
  { timestamps: true }
);

ContentIdeaSchema.index({ userId: 1, createdAt: -1 });

export const ContentIdeaModel = mongoose.model<IContentIdeaDocument>('ContentIdea', ContentIdeaSchema);
