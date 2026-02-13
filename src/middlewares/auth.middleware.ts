import { Request, Response, NextFunction } from 'express';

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

/** Attach user from session (optional; JWT middleware can override). */
export function attachUser(req: Request, res: Response, next: NextFunction): void {
  const s = (req as any).session;
  if (s?.userId && !req.user) {
    req.user = { id: s.userId, phone: s.phone || '', role: s.role || 'USER' };
  }
  next();
}

/** Require authenticated user (set by JWT or session). */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }
  next();
}
