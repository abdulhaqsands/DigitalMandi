import { prisma } from '../../prisma';
import type { CreateManualLedgerInput, ListLedgerQuery } from './ledger.validation';

/**
 * newBalance = previousBalance + credit - debit
 */
export const ledgerService = {
  async createManualEntry(data: CreateManualLedgerInput) {
    const party = await prisma.party.findUnique({ where: { id: data.partyId } });
    if (!party) throw new Error('Party not found');
    const previousBalance = party.currentBalance;
    const newBalance = previousBalance + data.credit - data.debit;
    const [ledger] = await prisma.$transaction([
      prisma.ledgerEntry.create({
        data: {
          partyId: data.partyId,
          debit: data.debit,
          credit: data.credit,
          balance: newBalance,
          note: data.note ?? null,
        },
      }),
      prisma.party.update({
        where: { id: data.partyId },
        data: { currentBalance: newBalance },
      }),
    ]);
    return prisma.ledgerEntry.findUnique({
      where: { id: ledger.id },
      include: { party: true },
    });
  },

  async listByParty(query: ListLedgerQuery) {
    const partyId = query.partyId;
    if (!partyId) throw new Error('partyId required');
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 50));
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.ledgerEntry.findMany({
        where: { partyId },
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: { entry: { include: { product: true, fromParty: true, toParty: true } } },
      }),
      prisma.ledgerEntry.count({ where: { partyId } }),
    ]);
    const party = await prisma.party.findUnique({ where: { id: partyId } });
    return {
      party: party ?? undefined,
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  },

  async getById(id: number) {
    const ledger = await prisma.ledgerEntry.findUnique({
      where: { id },
      include: { party: true, entry: { include: { product: true, fromParty: true, toParty: true } } },
    });
    if (!ledger) throw new Error('Ledger entry not found');
    return ledger;
  },

  async delete(id: number) {
    const ledger = await prisma.ledgerEntry.findUnique({ where: { id } });
    if (!ledger) throw new Error('Ledger entry not found');
    if (ledger.entryId != null) throw new Error('Cannot delete ledger entry linked to maal entry; delete the entry instead');
    const party = await prisma.party.findUnique({ where: { id: ledger.partyId } });
    if (!party) throw new Error('Party not found');
    const newBalance = party.currentBalance - ledger.credit + ledger.debit;
    await prisma.$transaction([
      prisma.ledgerEntry.delete({ where: { id } }),
      prisma.party.update({ where: { id: ledger.partyId }, data: { currentBalance: newBalance } }),
    ]);
    return { deleted: true, id };
  },
};
