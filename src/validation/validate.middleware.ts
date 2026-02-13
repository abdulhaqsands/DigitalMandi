import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

type Source = 'body' | 'query' | 'params';

/**
 * Validate request using Zod. Prevents invalid/malicious input (injection, bad types).
 */
export function validate(schema: ZodSchema, source: Source = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const data = req[source];
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors: Record<string, string[]> = {};
      result.error.flatten().fieldErrors &&
        Object.entries(result.error.flatten().fieldErrors).forEach(([k, v]) => {
          errors[k] = (v || []) as string[];
        });
      res.status(400).json({ success: false, message: 'Validation failed', errors });
      return;
    }
    (req as any)[`_validated_${source}`] = result.data;
    next();
  };
}
