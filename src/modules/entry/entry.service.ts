import { prisma } from '../../prisma';
import { inOutService } from '../inOut';
import type { CreateEntryInput, UpdateEntryInput } from './entry.validation';

/**
 * Balance rule: newBalance = previousBalance + credit - debit
 * Negative balance = udhaar (party owes)
 * fromParty = logged-in Arti ka shop (always); toParty = jisko maal diya (body)
 */
export const entryService = {
  async create(data: CreateEntryInput, userId: string, role: string) {
    if (role !== 'ARTI') throw new Error('Only Arti can create entries');
    const arti = await prisma.arti.findUnique({ where: { id: userId }, include: { party: true } });
    if (!arti) throw new Error('Arti not found');
    let fromPartyId = arti.partyId;
    if (!fromPartyId) {
      const shop = await prisma.party.create({
        data: {
          name: arti.shopName || arti.name,
          phone: arti.phone,
          type: 'SHOP',
          shopName: arti.shopName ?? null,
          address: arti.shopAddress ?? null,
        },
      });
      await prisma.arti.update({ where: { id: userId }, data: { partyId: shop.id } });
      fromPartyId = shop.id;
    }
    if (fromPartyId === data.toPartyId) throw new Error('fromParty and toParty must be different');
    const totalAmount = data.quantity * data.rate + (data.transportCost ?? 0) + (data.commission ?? 0);
    const [fromParty, toParty, product] = await Promise.all([
      prisma.party.findUnique({ where: { id: fromPartyId } }),
      prisma.party.findUnique({ where: { id: data.toPartyId } }),
      prisma.product.findUnique({ where: { id: data.productId } }),
    ]);
    if (!fromParty || !toParty) throw new Error('Party not found');
    if (!product) throw new Error('Product not found');

    const entry = await prisma.$transaction(async (tx: any) => {
      const ent = await tx.entry.create({
        data: {
          productId: data.productId,
          fromPartyId,
          toPartyId: data.toPartyId,
          quantity: data.quantity,
          rate: data.rate,
          totalAmount,
          isLoan: data.isLoan,
          transportCost: data.transportCost ?? null,
          commission: data.commission ?? null,
        },
      });
      if (data.isLoan) {
        const fromPrev = fromParty.currentBalance;
        const toPrev = toParty.currentBalance;
        const toNewBalance = toPrev + totalAmount - 0;
        const fromNewBalance = fromPrev + 0 - totalAmount;
        await tx.ledgerEntry.create({
          data: {
            partyId: data.toPartyId,
            entryId: ent.id,
            debit: 0,
            credit: totalAmount,
            balance: toNewBalance,
            note: `Loan entry #${ent.id}`,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            partyId: fromPartyId,
            entryId: ent.id,
            debit: totalAmount,
            credit: 0,
            balance: fromNewBalance,
            note: `Loan entry #${ent.id}`,
          },
        });
        await tx.party.update({ where: { id: data.toPartyId }, data: { currentBalance: toNewBalance } });
        await tx.party.update({ where: { id: fromPartyId }, data: { currentBalance: fromNewBalance } });
      }
      return ent;
    });
    const result = await prisma.entry.findUnique({
      where: { id: entry.id },
      include: { product: true, fromParty: true, toParty: true, ledgerEntries: true },
    });
    if (data.isLoan && result) {
      await inOutService.createInRecordFromEntry(result.id, result.totalAmount);
    }
    return result;
  },

  async list(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.entry.findMany({
        skip,
        take: limit,
        orderBy: { id: 'desc' },
        include: { product: true, fromParty: true, toParty: true },
      }),
      prisma.entry.count(),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(id: number) {
    const entry = await prisma.entry.findUnique({
      where: { id },
      include: { product: true, fromParty: true, toParty: true, ledgerEntries: { include: { party: true } } },
    });
    if (!entry) throw new Error('Entry not found');
    return entry;
  },

  async update(id: number, data: UpdateEntryInput) {
    const entry = await prisma.entry.findUnique({ where: { id }, include: { ledgerEntries: true } });
    if (!entry) throw new Error('Entry not found');
    const newTotal = (data.quantity ?? entry.quantity) * (data.rate ?? entry.rate) +
      (data.transportCost ?? entry.transportCost ?? 0) + (data.commission ?? entry.commission ?? 0);
    return prisma.$transaction(async (tx: any) => {
      if (entry.ledgerEntries.length > 0) {
        const fromParty = await tx.party.findUnique({ where: { id: entry.fromPartyId } });
        const toParty = await tx.party.findUnique({ where: { id: entry.toPartyId } });
        if (fromParty && toParty) {
          await tx.party.update({ where: { id: entry.fromPartyId }, data: { currentBalance: fromParty.currentBalance + entry.totalAmount } });
          await tx.party.update({ where: { id: entry.toPartyId }, data: { currentBalance: toParty.currentBalance - entry.totalAmount } });
        }
        await tx.ledgerEntry.deleteMany({ where: { entryId: id } });
      }
      const updated = await tx.entry.update({
        where: { id },
        data: {
          productId: data.productId ?? entry.productId,
          fromPartyId: data.fromPartyId ?? entry.fromPartyId,
          toPartyId: data.toPartyId ?? entry.toPartyId,
          quantity: data.quantity ?? entry.quantity,
          rate: data.rate ?? entry.rate,
          totalAmount: newTotal,
          isLoan: data.isLoan ?? entry.isLoan,
          transportCost: data.transportCost !== undefined ? data.transportCost : entry.transportCost,
          commission: data.commission !== undefined ? data.commission : entry.commission,
        },
      });
      const isLoan = data.isLoan ?? entry.isLoan;
      if (isLoan && updated) {
        const fromP = await tx.party.findUnique({ where: { id: updated.fromPartyId } });
        const toP = await tx.party.findUnique({ where: { id: updated.toPartyId } });
        if (fromP && toP) {
          const toNew = toP.currentBalance + newTotal;
          const fromNew = fromP.currentBalance - newTotal;
          await tx.ledgerEntry.createMany({
            data: [
              { partyId: updated.toPartyId, entryId: id, debit: 0, credit: newTotal, balance: toNew, note: `Loan entry #${id}` },
              { partyId: updated.fromPartyId, entryId: id, debit: newTotal, credit: 0, balance: fromNew, note: `Loan entry #${id}` },
            ],
          });
          await tx.party.update({ where: { id: updated.toPartyId }, data: { currentBalance: toNew } });
          await tx.party.update({ where: { id: updated.fromPartyId }, data: { currentBalance: fromNew } });
        }
      }
      return tx.entry.findUnique({
        where: { id },
        include: { product: true, fromParty: true, toParty: true, ledgerEntries: true },
      });
    });
  },

  async delete(id: number) {
    const entry = await prisma.entry.findUnique({ where: { id }, include: { ledgerEntries: true } });
    if (!entry) throw new Error('Entry not found');
    await prisma.$transaction(async (tx: any) => {
      if (entry.ledgerEntries.length > 0) {
        const fromP = await tx.party.findUnique({ where: { id: entry.fromPartyId } });
        const toP = await tx.party.findUnique({ where: { id: entry.toPartyId } });
        if (fromP && toP) {
          await tx.party.update({ where: { id: entry.fromPartyId }, data: { currentBalance: fromP.currentBalance + entry.totalAmount } });
          await tx.party.update({ where: { id: entry.toPartyId }, data: { currentBalance: toP.currentBalance - entry.totalAmount } });
        }
        await tx.ledgerEntry.deleteMany({ where: { entryId: id } });
      }
      await tx.entry.delete({ where: { id } });
    });
    return { deleted: true, id };
  },
};
