import { Request, Response, NextFunction } from 'express';
import validator from 'validator';

const allowedHosts = new Set(['yourdomain.com', 'www.yourdomain.com', 'localhost']);

/**
 * Open redirect: Only allow redirect to same-origin or whitelisted hosts.
 * Use for ?redirect= or redirect URL params.
 */
export function safeRedirectMiddleware(req: Request, res: Response, next: NextFunction): void {
  const redirect = (req.query.redirect as string) || (req.body?.redirect as string);
  if (!redirect || typeof redirect !== 'string') return next();

  try {
    const parsed = new URL(redirect, req.protocol + '://' + req.get('host'));
    const host = parsed.hostname.toLowerCase();
    if (!allowedHosts.has(host) && !validator.isURL(redirect, { require_host: true, host_whitelist: Array.from(allowedHosts) })) {
      (req as any).safeRedirectUrl = undefined;
      return next();
    }
    (req as any).safeRedirectUrl = parsed.toString();
  } catch {
    (req as any).safeRedirectUrl = undefined;
  }
  next();
}

export function getSafeRedirectUrl(req: Request): string | undefined {
  return (req as any).safeRedirectUrl;
}
