import mongoose, { Schema, Document } from 'mongoose';
import { IScript } from '../types';

export interface IScriptDocument extends Omit<IScript, '_id'>, Document {}

const SceneItemSchema = new Schema(
  {
    sceneNumber: { type: Number, required: true },
    title: { type: String },
    narration: { type: String, required: true },
    visualDescription: { type: String, required: true },
    bRollSuggestions: { type: String },
    onScreenText: { type: String },
    cameraSuggestions: { type: String },
    transition: { type: String },
    estimatedDurationSeconds: { type: Number },
  },
  { _id: false }
);

const ScriptSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, index: true },
    topic: { type: String, required: true, index: true },
    videoType: { type: String, required: true, index: true },
    targetAudience: { type: String, default: 'General audience' },
    tone: { type: String, default: 'Conversational' },
    language: { type: String, default: 'English' },
    duration: { type: String, default: '5 minutes' },
    scriptFormat: { type: String, default: 'Talking head with B-roll' },
    callToAction: { type: String, default: 'Subscribe & Comment' },
    keywords: [{ type: String }],
    structurePreferences: { type: String },
    sections: {
      title: { type: String, required: true },
      hook: { type: String, required: true },
      introduction: { type: String, required: true },
      mainScript: { type: String, required: true },
      conclusion: { type: String, required: true },
      callToAction: { type: String, required: true },
      visualSuggestions: [{ type: String }],
      scenes: [SceneItemSchema],
    },
    fullScript: { type: String, required: true },
    scenes: [SceneItemSchema],
    seoContent: {
      title: { type: String },
      description: { type: String },
      tags: [{ type: String }],
      hashtags: [{ type: String }],
      mainKeyword: { type: String },
      supportingKeywords: [{ type: String }],
      longTailKeywords: [{ type: String }],
      checklist: {
        hasMainKeywordInTitle: { type: Boolean, default: false },
        hasMainKeywordInDescription: { type: Boolean, default: false },
        hasReadableDescription: { type: Boolean, default: false },
        hasRelevantTags: { type: Boolean, default: false },
        hasHashtags: { type: Boolean, default: false },
        hasCta: { type: Boolean, default: false },
        hasTimestamps: { type: Boolean, default: false },
      },
    },
    wordCount: { type: Number, default: 0 },
    estimatedDurationMinutes: { type: Number, default: 0 },
    favorite: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['draft', 'in_progress', 'completed', 'archived'],
      default: 'draft',
      index: true,
    },
  },
  { timestamps: true }
);

ScriptSchema.index({ userId: 1, createdAt: -1 });
ScriptSchema.index({ userId: 1, favorite: 1 });
ScriptSchema.index({ title: 'text', topic: 'text', fullScript: 'text' });

export const ScriptModel = mongoose.model<IScriptDocument>('Script', ScriptSchema);
