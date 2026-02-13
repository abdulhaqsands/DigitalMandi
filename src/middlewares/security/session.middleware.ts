import session, { SessionOptions } from 'express-session';
import { RequestHandler } from 'express';
import { env } from '../../config';

const sessionConfig: SessionOptions = {
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  name: 'sid',
  cookie: {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none',
    maxAge: Number(env.SESSION_MAX_AGE_MS),
  },
  rolling: true,
};

/**
 * Session with secure options. Regenerate session on login to prevent session fixation.
 */
export const sessionMiddleware: RequestHandler = session(sessionConfig);
