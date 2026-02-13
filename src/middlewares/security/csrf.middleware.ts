import csurf from 'csurf';
import { Request, Response, NextFunction } from 'express';
import { env } from '../../config';

const csrfProtection = csurf({
  cookie: {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE as 'strict' | 'lax' | 'none',
    maxAge: 86400,
  },
  value: (req: any): string => (req.headers['x-csrf-token'] as string) || (req.body?._csrf as string) || '',
});

/**
 * CSRF: Require valid CSRF token for state-changing requests.
 */
export function csrfMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  (csrfProtection as any)(req, res, next);
}

export function getCsrfToken(req: Request, res: Response): void {
  const token = (req as unknown as { csrfToken?: () => string }).csrfToken?.();
  res.json({ csrfToken: token });
}
