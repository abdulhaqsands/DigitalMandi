import { Request, Response } from 'express';
import { productService } from './product.service';
import type { CreateProductInput, UpdateProductInput } from './product.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const productController = {
  async create(req: Request, res: Response) {
    const data = body<CreateProductInput>(req);
    const product = await productService.create(data);
    res.status(201).json({ success: true, data: product });
  },

  async list(_req: Request, res: Response) {
    const list = await productService.list();
    res.json({ success: true, data: list });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const product = await productService.getById(id);
    res.json({ success: true, data: product });
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateProductInput>(req);
    const product = await productService.update(id, data);
    res.json({ success: true, data: product });
  },

  async delete(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await productService.delete(id);
    res.json({ success: true, message: 'Product deleted' });
  },
};
