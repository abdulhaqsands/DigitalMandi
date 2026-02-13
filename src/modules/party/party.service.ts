import { prisma } from '../../prisma';
import type { CreatePartyInput, UpdatePartyInput, ListPartyQuery } from './party.validation';

const LINKABLE_PARTY_TYPES = ['ZAMENDAR', 'EXPORTER', 'SHOP'] as const;

export const partyService = {
  async create(data: CreatePartyInput) {
    if (data.type === 'BANK' && data.linkedPartyId != null) {
      const linked = await prisma.party.findUnique({
        where: { id: data.linkedPartyId },
        select: { type: true },
      });
      if (!linked || !LINKABLE_PARTY_TYPES.includes(linked.type as any)) {
        throw new Error('linkedPartyId must be a valid Zamendar, Exporter, or Mandi Shop');
      }
    }
    const { linkedPartyId, ...rest } = data;
    return prisma.party.create({
      data: {
        ...rest,
        linkedPartyId: data.type === 'BANK' ? linkedPartyId : undefined,
        currentBalance: data.openingBalance ?? 0,
      },
    });
  },

  async list(query: ListPartyQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;
    const where = query.type ? { type: query.type } : {};
    const [items, total] = await Promise.all([
      prisma.party.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: {
          linkedParty: { select: { id: true, name: true, type: true, phone: true } },
        },
      }),
      prisma.party.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(id: number) {
    const party = await prisma.party.findUnique({
      where: { id },
      include: {
        ledgerEntries: { orderBy: { id: 'desc' }, take: 50 },
        linkedParty: true, // BANK: kiska bank hai
      },
    });
    if (!party) throw new Error('Party not found');
    return party;
  },

  /** Dropdown ke liye: Zamendar, Exporter, Mandi Shop – Bank create waqt "ye bank kis ka" select */
  async listForBankLink() {
    const items = await prisma.party.findMany({
      where: { type: { in: ['ZAMENDAR', 'EXPORTER', 'SHOP'] } },
      select: { id: true, name: true, type: true, phone: true },
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });
    return { zamendars: items.filter((p) => p.type === 'ZAMENDAR'), exporters: items.filter((p) => p.type === 'EXPORTER'), shops: items.filter((p) => p.type === 'SHOP') };
  },

  async update(id: number, data: UpdatePartyInput) {
    const party = await prisma.party.findUnique({ where: { id }, select: { type: true } });
    if (!party) throw new Error('Party not found');
    const updateData = { ...data };
    if (party.type !== 'BANK') delete (updateData as any).linkedPartyId;
    else if (data.linkedPartyId != null) {
      const linked = await prisma.party.findUnique({
        where: { id: data.linkedPartyId },
        select: { type: true },
      });
      if (!linked || !LINKABLE_PARTY_TYPES.includes(linked.type as any)) {
        throw new Error('linkedPartyId must be a valid Zamendar, Exporter, or Mandi Shop');
      }
    }
    return prisma.party.update({ where: { id }, data: updateData });
  },

  async delete(id: number) {
    const party = await prisma.party.findUnique({ where: { id } });
    if (!party) throw new Error('Party not found');
    await prisma.party.delete({ where: { id } });
    return { deleted: true, id };
  },
};
