import { prisma } from '../../prisma';
import type {
  CreateInRecordInput,
  UpdateInRecordInput,
  CreateOutRecordInput,
  UpdateOutRecordInput,
  ListInOutQuery,
} from './inOut.validation';

/** Create IN record. If PARTY_PAYMENT, also update party ledger (debit = they paid us). */
async function createInRecord(data: CreateInRecordInput) {
  if (data.sourceType === 'PARTY_PAYMENT' && data.partyId) {
    const party = await prisma.party.findUnique({ where: { id: data.partyId } });
    if (!party) throw new Error('Party not found');
    const prev = party.currentBalance;
    const newBalance = prev + data.amount - 0;
    const inRec = await prisma.$transaction(async (tx: any) => {
      const rec = await tx.inRecord.create({
        data: {
          amount: data.amount,
          sourceType: data.sourceType,
          partyId: data.partyId,
          bankPartyId: data.bankPartyId ?? null,
          nameOrNote: data.nameOrNote ?? null,
          note: data.note ?? null,
        },
      });
      await tx.ledgerEntry.create({
        data: {
          partyId: data.partyId!,
          debit: data.amount,
          credit: 0,
          balance: newBalance,
          note: data.note ?? 'IN: Party payment',
        },
      });
      await tx.party.update({ where: { id: data.partyId }, data: { currentBalance: newBalance } });
      return rec;
    });
    return prisma.inRecord.findUnique({
      where: { id: inRec.id },
      include: { party: true, entry: { include: { product: true } } },
    });
  }
  const rec = await prisma.inRecord.create({
    data: {
      amount: data.amount,
      sourceType: data.sourceType,
      entryId: data.entryId ?? null,
      partyId: data.partyId ?? null,
      bankPartyId: data.bankPartyId ?? null,
      nameOrNote: data.nameOrNote ?? null,
      note: data.note ?? null,
    },
    include: { party: true, entry: { include: { product: true } } },
  });
  return rec;
}

export const inOutService = {
  createInRecord,

  /** Auto-create IN when loan entry is created (call from entry/calculator after creating entry). */
  async createInRecordFromEntry(entryId: number, amount: number) {
    return prisma.inRecord.create({
      data: { amount, sourceType: 'ENTRY', entryId },
      include: { entry: { include: { product: true, fromParty: true, toParty: true } } },
    });
  },

  async listIn(query: ListInOutQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;
    const where = query.partyId ? { partyId: query.partyId } : {};
    const [items, total] = await Promise.all([
      prisma.inRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: { party: true, entry: { include: { product: true, fromParty: true, toParty: true } } },
      }),
      prisma.inRecord.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getInById(id: number) {
    const r = await prisma.inRecord.findUnique({
      where: { id },
      include: { party: true, entry: { include: { product: true, fromParty: true, toParty: true } } },
    });
    if (!r) throw new Error('IN record not found');
    return r;
  },

  async updateIn(id: number, data: UpdateInRecordInput) {
    return prisma.inRecord.update({
      where: { id },
      data: {
        amount: data.amount,
        sourceType: data.sourceType,
        entryId: data.entryId,
        partyId: data.partyId,
        bankPartyId: data.bankPartyId,
        nameOrNote: data.nameOrNote,
        note: data.note,
      },
      include: { party: true, entry: true },
    });
  },

  async deleteIn(id: number) {
    const r = await prisma.inRecord.findUnique({ where: { id } });
    if (!r) throw new Error('IN record not found');
    if (r.sourceType === 'PARTY_PAYMENT' && r.partyId) {
      const party = await prisma.party.findUnique({ where: { id: r.partyId } });
      if (party) {
        const newBalance = party.currentBalance - r.amount;
        await prisma.$transaction([
          prisma.ledgerEntry.create({
            data: {
              partyId: r.partyId,
              debit: 0,
              credit: r.amount,
              balance: newBalance,
              note: 'Reversal: IN deleted',
            },
          }),
          prisma.party.update({ where: { id: r.partyId }, data: { currentBalance: newBalance } }),
        ]);
      }
    }
    await prisma.inRecord.delete({ where: { id } });
    return { deleted: true, id };
  },

  async createOutRecord(data: CreateOutRecordInput) {
    if (data.type === 'PARTY_REPAY' && data.partyId) {
      const party = await prisma.party.findUnique({ where: { id: data.partyId } });
      if (!party) throw new Error('Party not found');
      const prev = party.currentBalance;
      const newBalance = prev - data.amount;
      const outRec = await prisma.$transaction(async (tx: any) => {
        const rec = await tx.outRecord.create({
          data: {
            amount: data.amount,
            type: data.type,
            partyId: data.partyId,
            bankPartyId: data.bankPartyId ?? null,
            title: data.title ?? null,
            nameOrNote: data.nameOrNote ?? null,
            note: data.note ?? null,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            partyId: data.partyId!,
            debit: 0,
            credit: data.amount,
            balance: newBalance,
            note: data.note ?? 'OUT: Party repay',
          },
        });
        await tx.party.update({ where: { id: data.partyId }, data: { currentBalance: newBalance } });
        return rec;
      });
      return prisma.outRecord.findUnique({
        where: { id: outRec.id },
        include: { party: true },
      });
    }
    return prisma.outRecord.create({
      data: {
        amount: data.amount,
        type: data.type,
        partyId: data.partyId ?? null,
        bankPartyId: data.bankPartyId ?? null,
        title: data.title ?? null,
        nameOrNote: data.nameOrNote ?? null,
        note: data.note ?? null,
      },
      include: { party: true, fromParty: true },
    });
  },

  async listOut(query: ListInOutQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;
    const where = query.partyId ? { partyId: query.partyId } : {};
    const [items, total] = await Promise.all([
      prisma.outRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: { party: true },
      }),
      prisma.outRecord.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getOutById(id: number) {
    const r = await prisma.outRecord.findUnique({
      where: { id },
      include: { party: true },
    });
    if (!r) throw new Error('OUT record not found');
    return r;
  },

  async updateOut(id: number, data: UpdateOutRecordInput) {
    return prisma.outRecord.update({
      where: { id },
      data: {
        amount: data.amount,
        type: data.type,
        partyId: data.partyId,
        bankPartyId: data.bankPartyId,
        title: data.title,
        nameOrNote: data.nameOrNote,
        note: data.note,
      },
      include: { party: true },
    });
  },

  async deleteOut(id: number) {
    const r = await prisma.outRecord.findUnique({ where: { id } });
    if (!r) throw new Error('OUT record not found');
    if (r.type === 'PARTY_REPAY' && r.partyId) {
      const party = await prisma.party.findUnique({ where: { id: r.partyId } });
      if (party) {
        const newBalance = party.currentBalance + r.amount;
        await prisma.$transaction([
          prisma.ledgerEntry.create({
            data: {
              partyId: r.partyId,
              debit: r.amount,
              credit: 0,
              balance: newBalance,
              note: 'Reversal: OUT deleted',
            },
          }),
          prisma.party.update({ where: { id: r.partyId }, data: { currentBalance: newBalance } }),
        ]);
      }
    }
    await prisma.outRecord.delete({ where: { id } });
    return { deleted: true, id };
  },

  async summary() {
    const [totalIn, totalOut] = await Promise.all([
      prisma.inRecord.aggregate({ _sum: { amount: true } }),
      prisma.outRecord.aggregate({ _sum: { amount: true } }),
    ]);
    const inSum = totalIn._sum.amount ?? 0;
    const outSum = totalOut._sum.amount ?? 0;
    const balance = inSum - outSum;
    return { totalIn: inSum, totalOut: outSum, balance };
  },
};
