import admin from 'firebase-admin';
import { ENV } from './env';

let isFirebaseConfigured = false;

try {
  if (ENV.FIREBASE_PROJECT_ID && ENV.FIREBASE_CLIENT_EMAIL && ENV.FIREBASE_PRIVATE_KEY) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: ENV.FIREBASE_PROJECT_ID,
        clientEmail: ENV.FIREBASE_CLIENT_EMAIL,
        privateKey: ENV.FIREBASE_PRIVATE_KEY,
      }),
    });
    isFirebaseConfigured = true;
    console.log('✅ Firebase Admin SDK initialized.');
  } else {
    console.warn('⚠️ Firebase credentials not configured. Development simulated token validation will be active.');
  }
} catch (error: any) {
  console.warn(`⚠️ Firebase Admin initialization notice: ${error.message}`);
}

export { admin, isFirebaseConfigured };
