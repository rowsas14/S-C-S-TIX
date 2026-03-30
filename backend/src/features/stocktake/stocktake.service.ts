import { prisma } from '@/shared/prisma/client';

// Use 'as any' casts because Prisma Client was generated before schema updates.
// Re-run `npx -p prisma@5.22.0 prisma generate` to remove these casts.
const stocktakeModel = prisma.stocktake as any;
const stocktakeLineModel = prisma.stocktakeLine as any;

export class StocktakeService {
  /**
   * Start a new stocktake for an outlet.
   * Auto-populates lines from current inventory.
   * Only one active stocktake per outlet allowed.
   */
  static async startStocktake(userId: number, outletId: number) {
    // 0. Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You are not assigned to this outlet');

    // Check for existing active stocktake
    const existing = await stocktakeModel.findFirst({
      where: { outletId, status: 'in_progress' },
    });
    if (existing) {
      throw new Error('An active stocktake already exists for this outlet');
    }

    // Get current inventory for this outlet
    const inventory = await prisma.inventory.findMany({
      where: { outletId },
      include: {
        product: { select: { name: true, sku: true } },
        variant: { select: { variantName: true, sku: true } },
      },
    });

    // Create stocktake with auto-populated lines
    const stocktake = await stocktakeModel.create({
      data: {
        outletId,
        createdBy: userId,
        status: 'in_progress',
        lines: {
          create: inventory.map((item: any) => ({
            productId: item.productId,
            variantId: item.variantId,
            expectedQty: item.qtyOnHand,
            countedQty: 0,
            variance: Number(item.qtyOnHand) * -1,
          })),
        },
      },
      include: {
        lines: {
          include: {
            product: { select: { name: true, sku: true } },
            variant: { select: { variantName: true, sku: true } },
          },
        },
      },
    });

    return stocktake;
  }

  /**
   * Get a stocktake by ID with all lines
   */
  static async getStocktake(userId: number, id: number) {
    const stocktake = await stocktakeModel.findUnique({
      where: { id },
      include: {
        outlet: { select: { name: true } },
        lines: {
          include: {
            product: { select: { name: true, sku: true } },
            variant: { select: { variantName: true, sku: true } },
          },
          orderBy: { product: { name: 'asc' } },
        },
      },
    });

    if (!stocktake) throw new Error('Stocktake not found');

    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: stocktake.outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You do not have access to this stocktake');

    return stocktake;
  }

  /**
   * Get active stocktake for an outlet
   */
  static async getActiveStocktake(userId: number, outletId: number) {
    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You are not assigned to this outlet');

    return stocktakeModel.findFirst({
      where: { outletId, status: 'in_progress' },
      include: {
        outlet: { select: { name: true } },
        lines: {
          include: {
            product: { select: { name: true, sku: true } },
            variant: { select: { variantName: true, sku: true } },
          },
          orderBy: { product: { name: 'asc' } },
        },
      },
    });
  }

  /**
   * Update counted qty for a specific line
   */
  static async countLine(userId: number, lineId: number, countedQty: number) {
    const line = await stocktakeLineModel.findUnique({ 
      where: { id: lineId },
      include: { stocktake: true }
    });
    if (!line) throw new Error('Stocktake line not found');

    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: line.stocktake.outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You do not have access to this stocktake');

    const variance = countedQty - Number(line.expectedQty);

    return stocktakeLineModel.update({
      where: { id: lineId },
      data: {
        countedQty: countedQty.toString(),
        variance: variance.toString(),
      },
      include: {
        product: { select: { name: true, sku: true } },
        variant: { select: { variantName: true, sku: true } },
      },
    });
  }

  /**
   * Get variance report for a stocktake
   */
  static async getVarianceReport(userId: number, stocktakeId: number) {
    const stocktake = await stocktakeModel.findUnique({
      where: { id: stocktakeId },
      include: {
        outlet: { select: { name: true } },
        lines: {
          include: {
            product: { select: { name: true, sku: true, costPrice: true } },
            variant: { select: { variantName: true, sku: true } },
          },
          orderBy: { product: { name: 'asc' } },
        },
      },
    });

    if (!stocktake) throw new Error('Stocktake not found');

    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: stocktake.outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You do not have access to this stocktake');

    const summary = {
      totalLines: stocktake.lines.length,
      countedLines: stocktake.lines.filter((l: any) => Number(l.countedQty) > 0).length,
      matchedLines: stocktake.lines.filter((l: any) => Number(l.variance) === 0).length,
      positiveVariance: stocktake.lines.filter((l: any) => Number(l.variance) > 0).length,
      negativeVariance: stocktake.lines.filter((l: any) => Number(l.variance) < 0).length,
      totalVarianceValue: stocktake.lines.reduce((acc: number, l: any) => {
        return acc + (Number(l.variance) * Number(l.product.costPrice));
      }, 0),
    };

    return { stocktake, summary };
  }

  /**
   * Complete stocktake — applies stock corrections as StockMovements
   */
  static async completeStocktake(userId: number, stocktakeId: number) {
    const stocktake = await stocktakeModel.findUnique({
      where: { id: stocktakeId },
      include: { lines: true },
    });

    if (!stocktake) throw new Error('Stocktake not found');
    if (stocktake.status !== 'in_progress') throw new Error('Stocktake already completed');

    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: stocktake.outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You do not have access to this stocktake');

    return prisma.$transaction(async (tx: any) => {
      // 1. Mark stocktake as completed
      await tx.stocktake.update({
        where: { id: stocktakeId },
        data: {
          status: 'completed',
          completedBy: userId,
          completedAt: new Date(),
        },
      });

      // 2. For each line with a variance, create a stock movement and adjust inventory
      for (const line of stocktake.lines) {
        const variance = Number(line.variance);
        if (variance === 0) continue;

        // Create stock movement
        await tx.stockMovement.create({
          data: {
            movementType: 'stocktake',
            qty: variance.toString(),
            productId: line.productId,
            variantId: line.variantId,
            outletId: stocktake.outletId,
            referenceId: stocktakeId,
            referenceType: 'stocktake',
            createdBy: userId,
          },
        });

        // Adjust inventory
        const inventoryWhere = {
          outletId: stocktake.outletId,
          productId: line.productId,
          variantId: line.variantId ?? null,
        };

        const current = await tx.inventory.findFirst({ where: inventoryWhere });
        if (current) {
          await tx.inventory.update({
            where: { id: current.id },
            data: {
              qtyOnHand: line.countedQty.toString(),
              qtyAvailable: (Number(current.qtyAvailable) + variance).toString(),
            },
          });
        }
      }

      return { message: 'Stocktake completed and inventory adjusted' };
    });
  }
}
