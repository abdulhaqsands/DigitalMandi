import validator from 'validator';
import { Request, Response, NextFunction } from 'express';

/**
 * XSS / HTML injection: Sanitize request body, query, params with validator.escape.
 */
const sanitizeObject = (obj: unknown): unknown => {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') return validator.escape(validator.stripLow(obj));
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  if (typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) out[k] = sanitizeObject(v);
    return out;
  }
  return obj;
};

/**
 * Deep sanitize body/query for XSS and HTML injection.
 */
export function sanitizeInput(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') req.body = sanitizeObject(req.body) as typeof req.body;
  if (req.query && typeof req.query === 'object') req.query = sanitizeObject(req.query) as typeof req.query;
  next();
}
