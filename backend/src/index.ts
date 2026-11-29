import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { ENV } from './config/env';
import { connectDB } from './config/db';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

import scriptRoutes from './routes/script.routes';
import toolRoutes from './routes/tool.routes';
import ideaRoutes from './routes/idea.routes';
import calendarRoutes from './routes/calendar.routes';
import userRoutes from './routes/user.routes';

const app = express();

// Security and utility middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Allow frontend Vite during local dev and hosted domain in prod
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan(ENV.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(globalRateLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    app: 'YouTubeScript AI API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount modular API routes
app.use('/api/scripts', scriptRoutes);
app.use('/api', toolRoutes);
app.use('/api/ideas', ideaRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/users', userRoutes);

// Central error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  await connectDB();
  app.listen(ENV.PORT, () => {
    console.log(`🚀 YouTubeScript AI backend is running on http://localhost:${ENV.PORT}`);
  });
};

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
});

export default app;
