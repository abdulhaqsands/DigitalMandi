import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../config';
import type { JwtPayload } from '../interfaces/auth.types';

export interface AuthUser {
  id: string;
  phone: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Validate JWT from Authorization: Bearer <token> and attach user to req.
 * Use after optional session attach so JWT takes precedence.
 */
export function attachJwtUser(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return next();
  const token = auth.slice(7);
  try {
    const payload = verifyToken(token) as JwtPayload;
    if (payload.type !== 'access') {
      res.status(401).json({ success: false, message: 'Invalid token' });
      return;
    }
    req.user = { id: payload.sub, phone: payload.phone, role: payload.role };
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
    return;
  }
  next();
}
