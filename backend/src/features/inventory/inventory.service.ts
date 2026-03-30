import { prisma } from '@/shared/prisma/client';
import { stockAdjustmentSchema, stockTransferSchema } from './inventory.schema';
import { z } from 'zod';

export class InventoryService {
  /**
   * Manual stock adjustment, receiving, or damage recording
   */
  static async adjustStock(userId: number, data: z.infer<typeof stockAdjustmentSchema>, tx?: any) {
    // Outlet Isolation Check
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: data.outletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You are not assigned to this outlet');

    const executeAdjustment = async (client: any) => {
      // 1. Record the movement
      const movement = await client.stockMovement.create({
        data: {
          movementType: data.type,
          qty: data.qty.toString(),
          productId: data.productId,
          variantId: data.variantId,
          outletId: data.outletId,
          referenceId: data.referenceId,
          referenceType: data.referenceType,
          createdBy: userId,
        },
      });

      // 2. Identify target inventory record
      const inventoryWhere = {
        outletId: data.outletId,
        productId: data.productId,
        variantId: data.variantId ?? null,
      };

      // 3. Upsert inventory level
      const currentInventory = await client.inventory.findFirst({
        where: inventoryWhere,
      });

      if (currentInventory) {
        await client.inventory.update({
          where: { id: currentInventory.id },
          data: {
            qtyOnHand: (Number(currentInventory.qtyOnHand) + data.qty).toString(),
            qtyAvailable: (Number(currentInventory.qtyAvailable) + data.qty).toString(),
          },
        });
      } else {
        await client.inventory.create({
          data: {
            outletId: data.outletId,
            productId: data.productId,
            variantId: data.variantId,
            qtyOnHand: data.qty.toString(),
            qtyAvailable: data.qty.toString(),
            qtyReserved: '0',
          },
        });
      }

      return movement;
    };

    if (tx) {
      return executeAdjustment(tx);
    } else {
      return prisma.$transaction(async (newTx) => {
        return executeAdjustment(newTx);
      });
    }
  }

  /**
   * Initiate a stock transfer between outlets
   */
  static async initiateTransfer(userId: number, data: z.infer<typeof stockTransferSchema>) {
    // Outlet Isolation Check (Source outlet)
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: data.fromOutletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You are not assigned to the source outlet');

    return prisma.$transaction(async (tx: any) => {
      // 1. Create transfer record
      const transfer = await tx.stockTransfer.create({
        data: {
          fromOutletId: data.fromOutletId,
          toOutletId: data.toOutletId,
          productId: data.productId,
          variantId: data.variantId,
          qty: data.qty.toString(),
          status: 'pending',
        },
      });

      // 2. Deduct from source outlet
      await this.adjustStock(userId, {
        outletId: data.fromOutletId,
        productId: data.productId,
        variantId: data.variantId,
        type: 'transfer_out',
        qty: -data.qty,
        referenceId: transfer.id,
        referenceType: 'stock_transfer',
      }, tx);

      return transfer;
    });
  }

  /**
   * Confirm receipt of a transfer
   */
  static async confirmTransfer(userId: number, transferId: number) {
    const transfer = await prisma.stockTransfer.findUnique({
      where: { id: transferId },
    });

    if (!transfer || transfer.status !== 'pending') {
      throw new Error('Transfer invalid or already processed');
    }

    // Outlet Isolation Check (Destination outlet)
    const userOutlet = await prisma.userOutlet.findFirst({
      where: { userId, outletId: transfer.toOutletId }
    });
    if (!userOutlet) throw new Error('Unauthorized: You are not assigned to the destination outlet');

    return prisma.$transaction(async (tx: any) => {

      // 1. Update transfer status
      await tx.stockTransfer.update({
        where: { id: transferId },
        data: { status: 'completed' },
      });

      // 2. Add to destination outlet
      await this.adjustStock(userId, {
        outletId: transfer.toOutletId,
        productId: transfer.productId,
        variantId: transfer.variantId,
        type: 'transfer_in',
        qty: Number(transfer.qty),
        referenceId: transfer.id,
        referenceType: 'stock_transfer',
      }, tx);

      return transfer;
    });
  }

  /**
   * Get stock summary for an outlet
   */
  static async getInventorySummary(outletId: number) {
    const [inventory, pendingTransfersCount] = await Promise.all([
      prisma.inventory.findMany({
        where: { outletId },
        include: { product: true },
      }),
      prisma.stockTransfer.count({
        where: {
          OR: [{ fromOutletId: outletId }, { toOutletId: outletId }],
          status: 'pending',
        },
      }),
    ]);

    const lowStockCount = inventory.filter(item => 
      Number(item.qtyAvailable) <= Number((item as any).reorderLevel)
    ).length;

    const totalValue = inventory.reduce((acc, item) => {
      return acc + (Number(item.qtyOnHand) * Number(item.product.costPrice));
    }, 0);

    return {
      totalValue,
      lowStockCount,
      pendingTransfersCount,
    };
  }

  static async getInventoryByOutlet(outletId: number) {
    return prisma.inventory.findMany({
      where: { outletId },
      include: {
        product: { select: { name: true, sku: true, costPrice: true } },
        variant: { select: { variantName: true, sku: true } },
      },
      orderBy: { product: { name: 'asc' } },
    });
  }

  static async getMovements(filters: any) {
    return (prisma.stockMovement as any).findMany({
      where: filters,
      include: {
        product: { select: { name: true, sku: true } },
        variant: { select: { variantName: true } },
        outlet: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
