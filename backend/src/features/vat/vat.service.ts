import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class VatService {
  static async getAllRates(onlyActive: boolean = false) {
    return prisma.vatRate.findMany({
      where: onlyActive ? { isActive: true } : undefined,
      orderBy: { ratePercent: 'desc' }
    });
  }

  static async createRate(data: { name: string; ratePercent: number; isActive?: boolean }) {
    return prisma.vatRate.create({
      data
    });
  }

  static async updateRate(id: number, data: { name?: string; ratePercent?: number; isActive?: boolean }) {
    return prisma.vatRate.update({
      where: { id },
      data
    });
  }

  static async deleteRate(id: number) {
    // Check if in use
    const used = await prisma.product.count({ where: { vatRateId: id } });
    if (used > 0) {
      throw new Error('Cannot delete VAT rate that is assigned to products. Consider deactivating it instead.');
    }
    return prisma.vatRate.delete({ where: { id } });
  }

  static async generateVatReport(startDate: Date, endDate: Date, outletIds?: number[]) {
    // Calculate total VAT collected per rate
    const where: any = {
      sale: {
        status: 'completed',
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      }
    };

    if (outletIds && outletIds.length > 0) {
      where.sale.outletId = { in: outletIds };
    }

    const lines = await prisma.saleLine.findMany({
      where,
      include: {
        vatRate: true
      }
    });

    const report: Record<number, { name: string; netTotal: number; vatTotal: number; grossTotal: number }> = {};
    let totalNet = 0;
    let totalVat = 0;
    
    // Fallback ID for lines with no VatRate
    const NO_TAX_ID = -1;
    report[NO_TAX_ID] = { name: 'No Tax / Other', netTotal: 0, vatTotal: 0, grossTotal: 0 };

    lines.forEach(line => {
      const net = Number(line.netPrice || 0);
      const vat = Number(line.vatAmount || 0);

      totalNet += net;
      totalVat += vat;

      const rateId = line.vatRateId || NO_TAX_ID;
      if (!report[rateId]) {
        report[rateId] = {
          name: line.vatRate?.name || `Rate ${line.vatRate?.ratePercent}%`,
          netTotal: 0,
          vatTotal: 0,
          grossTotal: 0
        };
      }

      report[rateId].netTotal += net;
      report[rateId].vatTotal += vat;
      report[rateId].grossTotal += (net + vat);
    });

    // Also factor in "No Tax" row correctly
    if (report[NO_TAX_ID].netTotal === 0 && report[NO_TAX_ID].vatTotal === 0) {
      delete report[NO_TAX_ID];
    }

    return {
      period: { start: startDate, end: endDate },
      summary: Object.values(report),
      totals: {
        net: totalNet,
        vat: totalVat,
        gross: totalNet + totalVat
      }
    };
  }
}
