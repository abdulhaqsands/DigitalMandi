import { prisma } from '../../prisma';
import type { CreateProductInput, UpdateProductInput } from './product.validation';

export const productService = {
  async create(data: CreateProductInput) {
    return prisma.product.create({ data });
  },

  async list() {
    return prisma.product.findMany({ orderBy: { name: 'asc' } });
  },

  async getById(id: number) {
    const p = await prisma.product.findUnique({ where: { id } });
    if (!p) throw new Error('Product not found');
    return p;
  },

  async update(id: number, data: UpdateProductInput) {
    return prisma.product.update({ where: { id }, data });
  },

  async delete(id: number) {
    const p = await prisma.product.findUnique({ where: { id } });
    if (!p) throw new Error('Product not found');
    await prisma.product.delete({ where: { id } });
    return { deleted: true, id };
  },
};
