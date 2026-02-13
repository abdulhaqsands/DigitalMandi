import { prisma } from '../../prisma';
import type { CreateZamendarBillInput, UpdateZamendarBillInput } from './zamendarBill.validation';

export const zamendarBillService = {
  async create(data: CreateZamendarBillInput) {
    const totalCommission = data.bazgars.reduce((s, b) => s + b.commissionTotal, 0);
    const zamendar = await prisma.party.findUnique({ where: { id: data.zamendarId } });
    if (!zamendar) throw new Error('Zamendar (Party) not found');
    if (zamendar.type !== 'ZAMENDAR') throw new Error('Party must be type ZAMENDAR');

    const bill = await prisma.zamendarBill.create({
      data: {
        zamendarId: data.zamendarId,
        totalBori: data.totalBori,
        kiraya: data.kiraya,
        mazdori: data.mazdori,
        totalCommission,
        note: data.note ?? null,
        bazgars: {
          create: data.bazgars.map((b) => ({
            bazgarName: b.bazgarName,
            boriCount: b.boriCount,
            commissionPerBori: b.commissionPerBori ?? null,
            commissionTotal: b.commissionTotal,
            note: b.note ?? null,
          })),
        },
      },
      include: { zamendar: true, bazgars: true },
    });
    return bill;
  },

  async list(page = 1, limit = 20, zamendarId?: number) {
    const skip = (page - 1) * limit;
    const where = zamendarId ? { zamendarId } : {};
    const [items, total] = await Promise.all([
      prisma.zamendarBill.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: { zamendar: true, bazgars: true },
      }),
      prisma.zamendarBill.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(id: number) {
    const bill = await prisma.zamendarBill.findUnique({
      where: { id },
      include: { zamendar: true, bazgars: true },
    });
    if (!bill) throw new Error('Zamendar bill not found');
    return bill;
  },

  async update(id: number, data: UpdateZamendarBillInput) {
    const existing = await prisma.zamendarBill.findUnique({ where: { id }, include: { bazgars: true } });
    if (!existing) throw new Error('Zamendar bill not found');

    const totalCommission = data.bazgars
      ? data.bazgars.reduce((s, b) => s + b.commissionTotal, 0)
      : existing.bazgars.reduce((s: number, b: { commissionTotal: number }) => s + b.commissionTotal, 0);

    if (data.bazgars) {
      await prisma.zamendarBillBazgar.deleteMany({ where: { zamendarBillId: id } });
    }

    return prisma.zamendarBill.update({
      where: { id },
      data: {
        zamendarId: data.zamendarId,
        totalBori: data.totalBori,
        kiraya: data.kiraya,
        mazdori: data.mazdori,
        totalCommission: data.bazgars ? totalCommission : undefined,
        note: data.note,
        ...(data.bazgars && {
          bazgars: {
            create: data.bazgars.map((b) => ({
              bazgarName: b.bazgarName,
              boriCount: b.boriCount,
              commissionPerBori: b.commissionPerBori ?? null,
              commissionTotal: b.commissionTotal,
              note: b.note ?? null,
            })),
          },
        }),
      },
      include: { zamendar: true, bazgars: true },
    });
  },

  async delete(id: number) {
    await prisma.zamendarBill.delete({ where: { id } });
    return { deleted: true, id };
  },
};
