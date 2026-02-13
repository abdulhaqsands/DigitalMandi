import { prisma } from '../../prisma';
import type { CreateMandiPostInput, UpdateMandiPostInput, ListMandiPostQuery } from './mandiPost.validation';

export const mandiPostService = {
  async create(data: CreateMandiPostInput, artiId: string) {
    const product = await prisma.product.findUnique({ where: { id: data.productId } });
    if (!product) throw new Error('Product not found');
    return prisma.mandiPost.create({
      data: {
        artiId,
        productId: data.productId,
        title: data.title ?? null,
        pricePerMun: data.pricePerMun,
        quantity: data.quantity ?? null,
        unit: data.unit ?? 'mun',
        description: data.description ?? null,
        expiryDate: data.expiryDate,
        contactPhone: data.contactPhone ?? null,
      },
      include: {
        product: true,
        arti: { select: { id: true, name: true, phone: true, shopName: true, shopAddress: true } },
      },
    });
  },

  async list(query: ListMandiPostQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;
    const now = new Date();
    const where: any = {};
    if (query.productId && !isNaN(query.productId)) where.productId = query.productId;
    if (query.status) where.status = query.status;
    else where.status = 'ACTIVE'; // default: active only
    const [items, total] = await Promise.all([
      prisma.mandiPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: true,
          arti: { select: { id: true, name: true, phone: true, shopName: true, shopAddress: true } },
        },
      }),
      prisma.mandiPost.count({ where }),
    ]);
    const itemsWithContact = items.map((p) => ({
      ...p,
      contactPhone: p.contactPhone ?? p.arti.phone,
      isExpired: p.expiryDate < now && p.status === 'ACTIVE',
    }));
    return { items: itemsWithContact, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(id: number) {
    const post = await prisma.mandiPost.findUnique({
      where: { id },
      include: {
        product: true,
        arti: { select: { id: true, name: true, phone: true, shopName: true, shopAddress: true } },
      },
    });
    if (!post) throw new Error('Post not found');
    return {
      ...post,
      contactPhone: post.contactPhone ?? post.arti.phone,
      isExpired: post.expiryDate < new Date() && post.status === 'ACTIVE',
    };
  },

  async update(id: number, data: UpdateMandiPostInput, artiId: string) {
    const post = await prisma.mandiPost.findUnique({ where: { id } });
    if (!post) throw new Error('Post not found');
    if (post.artiId !== artiId) throw new Error('Only own post can be updated');
    return prisma.mandiPost.update({
      where: { id },
      data: {
        ...data,
        expiryDate: data.expiryDate ?? post.expiryDate,
      },
      include: {
        product: true,
        arti: { select: { id: true, name: true, phone: true, shopName: true, shopAddress: true } },
      },
    });
  },

  async delete(id: number, artiId: string) {
    const post = await prisma.mandiPost.findUnique({ where: { id } });
    if (!post) throw new Error('Post not found');
    if (post.artiId !== artiId) throw new Error('Only own post can be deleted');
    await prisma.mandiPost.delete({ where: { id } });
    return { deleted: true, id };
  },

  async listMy(artiId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.mandiPost.findMany({
        where: { artiId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { product: true },
      }),
      prisma.mandiPost.count({ where: { artiId } }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },
};
