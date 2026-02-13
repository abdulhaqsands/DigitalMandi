import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  API_PREFIX: z.string().default('/api/v1'),
  CLUSTER_ENABLED: z.string().transform((v) => v === 'true').default('false'),
  CLUSTER_WORKERS: z.string().optional(),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
  CSRF_SECRET: z.string().min(16).optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET required for auth (min 32 chars)'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  OTP_EXPIRY_MINUTES: z.string().transform(Number).default('10'),
  COOKIE_SECURE: z.string().transform((v) => v === 'true').default('false'),
  COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).default('lax'),
  SESSION_MAX_AGE_MS: z.string().transform(Number).default('86400000'),

  REDIS_URL: z.string().url().optional().or(z.literal('')),
  REDIS_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  CORS_ORIGINS: z.string().default('*'),
  CORS_CREDENTIALS: z.string().transform((v) => v === 'true').default('true'),

  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  RATE_LIMIT_LOGIN_MAX: z.string().transform(Number).default('5'),
  RATE_LIMIT_LOGIN_WINDOW_MS: z.string().transform(Number).default('900000'),

  HELMET_CONTENT_SECURITY_POLICY: z.string().transform((v) => v === 'true').default('true'),
  HELMET_HSTS_ENABLED: z.string().transform((v) => v === 'true').default('false'),
  X_FRAME_OPTIONS: z.enum(['DENY', 'SAMEORIGIN']).default('DENY'),
  CONTENT_TYPE_OPTIONS: z.string().default('nosniff'),

  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_SENSITIVE: z.string().transform((v) => v === 'true').default('false'),

  SOCKET_CORS_ORIGINS: z.string().default('*'),
  SOCKET_ENABLED: z.string().transform((v) => v === 'true').default('true'),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    process.exit(1);
  }
  return parsed.data;
}

export const env = loadEnv();
