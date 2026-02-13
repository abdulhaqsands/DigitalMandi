import express, { Express } from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import {
  helmetMiddleware,
  corsMiddleware,
  sanitizeInput,
  apiRateLimiter,
  sessionMiddleware,
  safeRedirectMiddleware,
  noSensitiveErrorMiddleware,
  attachUser,
  attachJwtUser,
} from './middlewares';
import { apiRoutes, API_PREFIX } from './routes';
import { env } from './config';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

const app: Express = express();

app.use(compression());
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.SESSION_SECRET));
app.use(sanitizeInput);
app.use(sessionMiddleware);
app.use(attachUser);
app.use(attachJwtUser);
app.use(safeRedirectMiddleware);

app.use(API_PREFIX, apiRateLimiter, apiRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (_req, res) => res.json({ name: 'Digital Mandi API', version: '1.0.0' }));

app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }));
app.use(noSensitiveErrorMiddleware);

export default app;
