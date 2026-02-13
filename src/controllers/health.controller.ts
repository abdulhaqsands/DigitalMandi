import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const healthController = {
  async ping(_req: Request, res: Response) {
    res.json({ success: true, message: 'pong', timestamp: new Date().toISOString() });
  },

  async ready(_req: Request, res: Response) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ success: true, status: 'ready' });
    } catch (e) {
      res.status(503).json({ success: false, status: 'not ready', message: 'Database unavailable' });
    }
  },
};
