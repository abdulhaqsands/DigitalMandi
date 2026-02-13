import { prisma } from '../../prisma';
import { inOutService } from '../inOut';
import type { CalculatorCreateEntryInput } from './calculator.validation';
import { computeFromCalculator } from './calculator.validation';

const MUN_KG = 40;

export const calculatorService = {
  /**
   * Compute only (no DB). Response: toPartyId, productId, bags, weights, ratePerMun, isLoan, totalWeight, totalAmount.
   * Ye response create-entry ko pass karo – save hoga.
   */
  compute(data: { toPartyId: number; productId: number; bags: number; weights: number[]; ratePerMun: number; isLoan: boolean }) {
    const { totalWeight, totalAmount } = computeFromCalculator(data.weights, data.ratePerMun);
    return {
      toPartyId: data.toPartyId,
      productId: data.productId,
      bags: data.bags,
      weights: data.weights,
      ratePerMun: data.ratePerMun,
      isLoan: data.isLoan,
      totalWeight,
      totalAmount: Math.round(totalAmount * 100) / 100,
    };
  },

  /**
   * Create entry from calculator sheet: weights array + rate per mun.
   * quantity = totalWeight (kg), rate = per kg, totalAmount = (totalWeight/40)*ratePerMun.
   * Cash (isLoan=false) = entry only; Loan (isLoan=true) = entry + ledger.
   */
  async createEntry(data: CalculatorCreateEntryInput, userId: string, role: string) {
    if (role !== 'ARTI') throw new Error('Only Arti can create entries');
    const arti = await prisma.arti.findUnique({ where: { id: userId } });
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
    const { totalWeight, totalAmount, ratePerKg } = computeFromCalculator(data.weights, data.ratePerMun);
    const [fromParty, toParty, product] = await Promise.all([
      prisma.party.findUnique({ where: { id: fromPartyId } }),
      prisma.party.findUnique({ where: { id: data.toPartyId } }),
      prisma.product.findUnique({ where: { id: data.productId } }),
    ]);
    if (!fromParty || !toParty) throw new Error('Party not found');
    if (!product) throw new Error('Product not found');

    const finalAmount = totalAmount;

    const entry = await prisma.$transaction(async (tx: any) => {
      const ent = await tx.entry.create({
        data: {
          productId: data.productId,
          fromPartyId,
          toPartyId: data.toPartyId,
          quantity: totalWeight,
          rate: ratePerKg,
          totalAmount: finalAmount,
          isLoan: data.isLoan,
          transportCost: null,
          commission: null,
        },
      });
      if (data.isLoan) {
        const fromPrev = fromParty.currentBalance;
        const toPrev = toParty.currentBalance;
        const toNewBalance = toPrev + finalAmount;
        const fromNewBalance = fromPrev - finalAmount;
        await tx.ledgerEntry.create({
          data: {
            partyId: data.toPartyId,
            entryId: ent.id,
            debit: 0,
            credit: finalAmount,
            balance: toNewBalance,
            note: data.note ?? `Calculator #${ent.id} (${data.weights.length} bori)`,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            partyId: fromPartyId,
            entryId: ent.id,
            debit: finalAmount,
            credit: 0,
            balance: fromNewBalance,
            note: data.note ?? `Calculator #${ent.id}`,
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

  /**
   * Parties for dropdown: Zamendar, Exporter, Shop (jinki entry ho sakti he).
   * Grouped by type for UI.
   */
  async getPartiesForDropdown() {
    const parties = await prisma.party.findMany({
      where: { status: true, type: { in: ['ZAMENDAR', 'EXPORTER', 'SHOP'] } },
      select: { id: true, name: true, type: true, phone: true, shopName: true },
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });
    const zamendar = parties.filter((p: { type: string }) => p.type === 'ZAMENDAR');
    const exporter = parties.filter((p: { type: string }) => p.type === 'EXPORTER');
    const shop = parties.filter((p: { type: string }) => p.type === 'SHOP');
    return { zamendar, exporter, shop, all: parties };
  },
};
