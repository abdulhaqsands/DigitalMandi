import cors from 'cors';
import { env } from '../../config';

const origins = env.CORS_ORIGINS === '*' ? '*' : env.CORS_ORIGINS.split(',').map((o) => o.trim());

/**
 * CORS: Control allowed origins to prevent unauthorized cross-origin requests.
 */
export const corsMiddleware = cors({
  origin: (origin, cb) => {
    if (origins === '*') return cb(null, true);
    if (!origin || origins.includes(origin)) return cb(null, true);
    cb(new Error('CORS not allowed'));
  },
  credentials: env.CORS_CREDENTIALS,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  exposedHeaders: [],
});
