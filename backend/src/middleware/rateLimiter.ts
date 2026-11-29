import rateLimit from 'express-rate-limit';

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const aiGenerationRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 AI generations per minute max
  message: {
    success: false,
    message: 'AI generation rate limit exceeded. Please wait a moment before sending another request.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
