import { Request, Response, NextFunction } from 'express';

export type Role = 'user' | 'admin';

/**
 * Broken access control / IDOR: Require role. Attach user to req in auth middleware.
 * Always validate resource ownership in service layer (e.g. can this user access this ID?).
 */
export function requireRole(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const role = (user.role as string) || 'user';
    if (!allowed.includes(role as Role)) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    next();
  };
}

/**
 * Optional: require resource ownership. Use in services: ensure req.user.id matches resource.userId.
 */
export function assertOwner(userId: string, resourceUserId: string): boolean {
  return userId === resourceUserId;
}
