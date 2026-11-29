import mongoose from 'mongoose';
import { ENV } from './env';

export let isConnectedToDb = false;

export const connectDB = async (): Promise<void> => {
  try {
    if (!ENV.MONGODB_URI) {
      console.warn('⚠️ MONGODB_URI not provided. Running in in-memory simulation mode.');
      return;
    }

    mongoose.set('strictQuery', false);
    await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnectedToDb = true;
    console.log('✅ Connected to MongoDB successfully.');
  } catch (error: any) {
    console.warn(`⚠️ MongoDB connection failed: ${error.message}. Running in resilient local mode.`);
    isConnectedToDb = false;
  }
};
