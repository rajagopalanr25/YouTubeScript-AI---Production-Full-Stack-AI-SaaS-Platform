import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from '../types';

export interface IUserDocument extends Omit<IUser, '_id'>, Document {}

const UserSchema: Schema = new Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    avatar: { type: String, default: '' },
    plan: {
      type: String,
      enum: ['free', 'creator', 'pro'],
      default: 'free',
      index: true,
    },
    preferences: {
      defaultLanguage: { type: String, default: 'English' },
      defaultTone: { type: String, default: 'Engaging & Conversational' },
      defaultDuration: { type: String, default: '5-8 minutes' },
      defaultFormat: { type: String, default: 'Talking head with B-roll' },
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    },
    usage: {
      scriptsGeneratedThisMonth: { type: Number, default: 0 },
      totalScriptsGenerated: { type: Number, default: 0 },
      lastResetDate: { type: Date, default: Date.now },
      quotaLimit: { type: Number, default: 5 },
    },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUserDocument>('User', UserSchema);
