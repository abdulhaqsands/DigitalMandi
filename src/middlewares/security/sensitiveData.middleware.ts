import { Request, Response, NextFunction } from 'express';
import { env } from '../../config';

/**
 * Sensitive data exposure: Never send stack traces or internal errors to client in production.
 */
export function noSensitiveErrorMiddleware(
  err: Error & { status?: number },
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  const payload: { success: false; message: string; stack?: string } = {
    success: false,
    message: env.NODE_ENV === 'production' && !env.LOG_SENSITIVE ? 'Internal server error' : err.message,
  };
  if (env.NODE_ENV !== 'production' && err.stack) payload.stack = err.stack;
  res.status(status).json(payload);
}
