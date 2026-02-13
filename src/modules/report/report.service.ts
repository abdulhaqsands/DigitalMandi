import { prisma } from '../../prisma';

export const reportService = {
  async partyBalancesSummary(type?: 'ZAMENDAR' | 'EXPORTER' | 'SHOP' | 'BANK') {
    const where = type ? { type } : {};
    const parties = await prisma.party.findMany({
      where: { ...where, status: true },
      select: {
        id: true,
        name: true,
        type: true,
        currentBalance: true,
        openingBalance: true,
        phone: true,
        shopName: true,
        bankName: true,
      },
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });
    const summary = {
      totalParties: parties.length,
      totalPositiveBalance: parties.filter((p: { currentBalance: number }) => p.currentBalance > 0).reduce((s: number, p: { currentBalance: number }) => s + p.currentBalance, 0),
      totalNegativeBalance: parties.filter((p: { currentBalance: number }) => p.currentBalance < 0).reduce((s: number, p: { currentBalance: number }) => s + p.currentBalance, 0),
      byType: {} as Record<string, { count: number; totalBalance: number }>,
    };
    for (const p of parties) {
      const t = p.type;
      if (!summary.byType[t]) summary.byType[t] = { count: 0, totalBalance: 0 };
      summary.byType[t].count += 1;
      summary.byType[t].totalBalance += p.currentBalance;
    }
    return { parties, summary };
  },
};
