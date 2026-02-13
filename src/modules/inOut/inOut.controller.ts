import { Request, Response } from 'express';
import { inOutService } from './inOut.service';
import type {
  CreateInRecordInput,
  UpdateInRecordInput,
  CreateOutRecordInput,
  UpdateOutRecordInput,
  ListInOutQuery,
} from './inOut.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}
function query<T>(req: Request): T {
  return (req as any)._validated_query as T;
}

export const inOutController = {
  async createIn(req: Request, res: Response) {
    const data = body<CreateInRecordInput>(req);
    const record = await inOutService.createInRecord(data);
    res.status(201).json({ success: true, data: record });
  },

  async listIn(req: Request, res: Response) {
    const q = query<ListInOutQuery>(req);
    const result = await inOutService.listIn(q);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async getInById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const record = await inOutService.getInById(id);
    res.json({ success: true, data: record });
  },

  async updateIn(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateInRecordInput>(req);
    const record = await inOutService.updateIn(id, data);
    res.json({ success: true, data: record });
  },

  async deleteIn(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await inOutService.deleteIn(id);
    res.json({ success: true, message: 'IN record deleted' });
  },

  async createOut(req: Request, res: Response) {
    const data = body<CreateOutRecordInput>(req);
    const record = await inOutService.createOutRecord(data);
    res.status(201).json({ success: true, data: record });
  },

  async listOut(req: Request, res: Response) {
    const q = query<ListInOutQuery>(req);
    const result = await inOutService.listOut(q);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async getOutById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const record = await inOutService.getOutById(id);
    res.json({ success: true, data: record });
  },

  async updateOut(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateOutRecordInput>(req);
    const record = await inOutService.updateOut(id, data);
    res.json({ success: true, data: record });
  },

  async deleteOut(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await inOutService.deleteOut(id);
    res.json({ success: true, message: 'OUT record deleted' });
  },

  async summary(_req: Request, res: Response) {
    const result = await inOutService.summary();
    res.json({ success: true, data: result });
  },
};
