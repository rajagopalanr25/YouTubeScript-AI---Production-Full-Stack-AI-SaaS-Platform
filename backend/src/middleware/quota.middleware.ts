import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { ENV } from '../config/env';

export const quotaMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ success: false, message: 'Unauthorized access.' });
      return;
    }

    const userPlan = user.plan || 'free';
    let maxQuota = ENV.QUOTA.FREE;
    if (userPlan === 'creator') maxQuota = ENV.QUOTA.CREATOR;
    if (userPlan === 'pro') maxQuota = ENV.QUOTA.PRO;

    const used = user.usage?.scriptsGeneratedThisMonth || 0;

    if (used >= maxQuota) {
      res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        message: `Monthly script generation limit (${maxQuota}) reached for ${userPlan.toUpperCase()} plan. Please upgrade your plan for higher generation limits.`,
        currentUsage: used,
        maxQuota,
        plan: userPlan,
      });
      return;
    }

    next();
  } catch (error: any) {
    next(error);
  }
};
