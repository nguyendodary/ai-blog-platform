import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { clerkAuth } from './middleware/auth.js';
import blogRoutes from './routes/blogRoutes.js';
import { blogCommentRouter, adminCommentRouter } from './routes/commentRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

dotenv.config();

const app = express();
const BASE_PORT = parseInt(process.env.PORT || '5000', 10) || 5000;

// Middleware
app.set('trust proxy', 1);
app.use(helmet());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Also allow 127.0.0.1 variants for local development
const expandedOrigins = allowedOrigins.flatMap(origin => {
  const origins = [origin];
  if (origin.includes('localhost')) {
    origins.push(origin.replace('localhost', '127.0.0.1'));
  }
  return origins;
});

app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    if (expandedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(clerkAuth); // Attach Clerk auth to all requests

// Specific rate limiter for AI generation (10 requests per 15 minutes)
const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI generation requests from this IP, please try again after 15 minutes' }
});

// Routes
app.use('/api/blogs', blogRoutes);
app.use('/api/blogs', blogCommentRouter);
app.use('/api/comments', adminCommentRouter);
app.use('/api/ai', aiRateLimiter, aiRoutes);

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

function listenWithFallback(startPort, maxTries = 10) {
  let port = startPort;
  let tries = 0;

  const attempt = () => {
    const server = app.listen(port, () => console.log(`Server running on port ${port}`));
    server.on('error', (err) => {
      if (err?.code === 'EADDRINUSE' && tries < maxTries) {
        tries += 1;
        port += 1;
        console.warn(`Port in use; retrying on port ${port}...`);
        setTimeout(attempt, 50);
        return;
      }
      console.error('Server error:', err);
      process.exit(1);
    });
  };

  attempt();
}

listenWithFallback(BASE_PORT);
