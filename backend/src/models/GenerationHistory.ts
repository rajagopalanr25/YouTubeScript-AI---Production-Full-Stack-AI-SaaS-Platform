import mongoose, { Schema, Document } from 'mongoose';
import { IGenerationHistory } from '../types';

export interface IGenerationHistoryDocument extends Omit<IGenerationHistory, '_id'>, Document {}

const GenerationHistorySchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    toolType: { type: String, required: true, index: true },
    promptMetadata: { type: Schema.Types.Mixed, default: {} },
    output: { type: Schema.Types.Mixed, required: true },
    tokenUsage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

GenerationHistorySchema.index({ userId: 1, createdAt: -1 });

export const GenerationHistoryModel = mongoose.model<IGenerationHistoryDocument>(
  'GenerationHistory',
  GenerationHistorySchema
);
