import { Request, Response, NextFunction } from 'express';
import { admin, isFirebaseConfigured } from '../config/firebase';
import { DataStore } from '../utils/dataStore';
import { IUser } from '../types';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  firebaseUid?: string;
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required. Missing Bearer token.' });
      return;
    }

    const token = authHeader.split('Bearer ')[1].trim();

    if (isFirebaseConfigured) {
      try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        const user = await DataStore.getOrCreateUser(
          decodedToken.uid,
          decodedToken.email || `user_${decodedToken.uid.substring(0, 5)}@youtubescript.ai`,
          decodedToken.name || ''
        );
        req.user = user;
        req.firebaseUid = decodedToken.uid;
        next();
        return;
      } catch (err: any) {
        res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
        return;
      }
    }

    // Development / Resilient Auth Mode
    // Allows testing in local environment without blocking if service account isn't yet configured
    let uid = 'dev_user_123';
    let email = 'creator@youtubescript.ai';
    let name = 'Demo Creator';

    // Parse simple dev tokens like "demo-token:custom_uid:custom_email"
    if (token.startsWith('dev_') || token.startsWith('demo_')) {
      const parts = token.split(':');
      if (parts[1]) uid = parts[1];
      if (parts[2]) email = parts[2];
      if (parts[3]) name = parts[3];
    } else {
      uid = `usr_${token.substring(0, 10)}`;
    }

    const user = await DataStore.getOrCreateUser(uid, email, name);
    req.user = user;
    req.firebaseUid = uid;
    next();
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal authentication error: ' + error.message });
  }
};
