import { prisma } from '../../prisma';
import type { CreateZamendarAdvanceInput, UpdateZamendarAdvanceInput } from './zamendarAdvance.validation';

/**
 * Zamendar Advance – IN/OUT se alag dedicated sheet.
 * Zamendar ne kis shop se kitna advance liya – ye maintain hota hai.
 */
export const zamendarAdvanceService = {
  async create(data: CreateZamendarAdvanceInput, artiId: string) {
    const arti = await prisma.arti.findUnique({ where: { id: artiId } });
    if (!arti) throw new Error('Arti not found');
    if (!arti.partyId) throw new Error('Arti shop not set – create party first');
    const zamendar = await prisma.party.findUnique({ where: { id: data.zamendarId } });
    if (!zamendar || zamendar.type !== 'ZAMENDAR') throw new Error('Zamendar not found');
    if (zamendar.id === arti.partyId) throw new Error('Cannot give advance to own shop');
    return prisma.zamendarAdvance.create({
      data: {
        zamendarId: data.zamendarId,
        fromPartyId: arti.partyId,
        amount: data.amount,
        note: data.note ?? null,
      },
      include: {
        zamendar: { select: { id: true, name: true, phone: true } },
        fromParty: { select: { id: true, name: true, shopName: true, phone: true } },
      },
    });
  },

  async listAll() {
    const agg = await prisma.zamendarAdvance.groupBy({
      by: ['zamendarId'],
      _sum: { amount: true },
    });
    const zamendarIds = [...new Set(agg.map((a) => a.zamendarId))];
    const zamendars = await prisma.party.findMany({
      where: { id: { in: zamendarIds }, type: 'ZAMENDAR', status: true },
      select: { id: true, name: true, phone: true, address: true },
      orderBy: { name: 'asc' },
    });
    const advanceMap = new Map<number, number>();
    agg.forEach((a) => advanceMap.set(a.zamendarId, a._sum.amount ?? 0));
    const items = zamendars.map((z) => ({
      ...z,
      totalAdvance: advanceMap.get(z.id) ?? 0,
    }));
    return { items, total: items.length };
  },

  async getByZamendarId(zamendarId: number) {
    const zamendar = await prisma.party.findUnique({
      where: { id: zamendarId, type: 'ZAMENDAR' },
      select: { id: true, name: true, phone: true, address: true },
    });
    if (!zamendar) throw new Error('Zamendar not found');
    const records = await prisma.zamendarAdvance.findMany({
      where: { zamendarId },
      include: { fromParty: { select: { id: true, name: true, shopName: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const breakdown = records.map((r) => ({
      id: r.id,
      amount: r.amount,
      shopName: r.fromParty?.shopName || r.fromParty?.name || 'Unknown',
      shopId: r.fromPartyId,
      shopPhone: r.fromParty?.phone ?? null,
      note: r.note,
      createdAt: r.createdAt,
    }));
    const totalAdvance = records.reduce((sum, r) => sum + r.amount, 0);
    return {
      zamendar: { ...zamendar, totalAdvance },
      breakdown,
    };
  },

  async search(query?: string) {
    const where: any = { type: 'ZAMENDAR', status: true };
    if (query && query.trim()) {
      where.OR = [
        { name: { contains: query.trim() } },
        { phone: { contains: query.trim() } },
      ];
    }
    const zamendars = await prisma.party.findMany({
      where,
      select: { id: true, name: true, phone: true },
      orderBy: { name: 'asc' },
      take: 50,
    });
    const ids = zamendars.map((z) => z.id);
    const agg = await prisma.zamendarAdvance.groupBy({
      by: ['zamendarId'],
      where: { zamendarId: { in: ids } },
      _sum: { amount: true },
    });
    const advanceMap = new Map<number, number>();
    agg.forEach((a) => advanceMap.set(a.zamendarId, a._sum.amount ?? 0));
    const items = zamendars.map((z) => ({
      ...z,
      totalAdvance: advanceMap.get(z.id) ?? 0,
    }));
    return { items };
  },

  async update(recordId: number, data: UpdateZamendarAdvanceInput, artiId: string) {
    const arti = await prisma.arti.findUnique({ where: { id: artiId } });
    if (!arti || !arti.partyId) throw new Error('Arti shop not set');
    const rec = await prisma.zamendarAdvance.findUnique({ where: { id: recordId } });
    if (!rec) throw new Error('Advance record not found');
    if (rec.fromPartyId !== arti.partyId) throw new Error('Only your shop can edit this advance');
    const updateData: { amount?: number; note?: string | null } = {};
    if (data.amount != null) updateData.amount = data.amount;
    if (data.note !== undefined) updateData.note = data.note;
    return prisma.zamendarAdvance.update({
      where: { id: recordId },
      data: updateData,
      include: {
        zamendar: { select: { id: true, name: true, phone: true } },
        fromParty: { select: { id: true, name: true, shopName: true, phone: true } },
      },
    });
  },

  async delete(recordId: number, artiId: string) {
    const arti = await prisma.arti.findUnique({ where: { id: artiId } });
    if (!arti || !arti.partyId) throw new Error('Arti shop not set');
    const rec = await prisma.zamendarAdvance.findUnique({ where: { id: recordId } });
    if (!rec) throw new Error('Advance record not found');
    if (rec.fromPartyId !== arti.partyId) throw new Error('Only your shop can delete this advance');
    await prisma.zamendarAdvance.delete({ where: { id: recordId } });
    return { deleted: true, id: recordId };
  },
};
