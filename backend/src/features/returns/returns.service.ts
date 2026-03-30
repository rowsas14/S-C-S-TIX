import { prisma } from '@/shared/prisma/client';
import { processReturnSchema, processExchangeSchema } from './returns.schema';
import { z } from 'zod';

export class ReturnsService {
  /**
   * Process a Full or Partial Return (#80, #81)
   */
  static async processReturn(userId: number, data: z.infer<typeof processReturnSchema>) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Validate Original Sale
      const sale = await tx.sale.findUnique({
        where: { saleRef: data.saleRef },
        include: { lines: { include: { product: true, variant: true } } },
      });
      if (!sale) throw new Error('Original sale not found');

      // 2. Validate Items & Check isReturnable (#85)
      let totalRefund = 0;
      const linesToCreate = [];
      const stockMovements = [];

      for (const item of data.items) {
        const saleLine = sale.lines.find((l: any) => l.id === item.saleLineId);
        if (!saleLine) throw new Error(`Sale line ${item.saleLineId} not found in sale`);

        // Check if returnable
        if (!saleLine.product.isReturnable) {
          throw new Error(`Product ${saleLine.product.name} is non-returnable`);
        }
        if (saleLine.variant && !saleLine.variant.isReturnable) {
          throw new Error(`Variant ${saleLine.variant.variantName} is non-returnable`);
        }

        // Validate quantity bounds (could add check for previously returned qty here)
        if (item.qty > Number(saleLine.qty)) {
          throw new Error(`Cannot return more than purchased for ${saleLine.product.name}`);
        }

        const refundAmt = Number(saleLine.unitPrice) * item.qty;
        totalRefund += refundAmt;

        linesToCreate.push({
          saleLineId: item.saleLineId,
          qtyReturned: item.qty.toString(),
          restock: item.restock,
        });

        // 3. Prepare Stock Movements (#86, #87)
        if (item.restock) {
          stockMovements.push({
            type: 'return',
            qty: item.qty,
            productId: saleLine.productId,
            variantId: saleLine.variantId,
          });
        } else {
          stockMovements.push({
            type: 'damaged',
            qty: item.qty,
            productId: saleLine.productId,
            variantId: saleLine.variantId,
          });
        }
      }

      // 4. Create Return Record (#84)
      const lastReturn = await tx.return.findFirst({ orderBy: { id: 'desc' } });
      const returnRef = `RET-${(lastReturn?.id || 0) + 1}-${Date.now().toString().slice(-4)}`;

      const ret = await tx.return.create({
        data: {
          originalSaleId: sale.id,
          returnRef,
          outletId: data.outletId,
          tillSessionId: data.tillSessionId,
          cashierId: userId,
          totalRefund: totalRefund.toString(),
          reason: data.reason || 'No reason provided',
          action: 'refund',
          lines: { create: linesToCreate },
          payments: {
            create: [{ method: data.refundMethod, amount: totalRefund.toString() }], // #82, #83
          },
        },
      });

      // 5. Execute Inventory Updates
      for (const sm of stockMovements) {
        if (sm.type === 'return') {
          // Add back to inventory
          const current = await tx.inventory.findFirst({
            where: {
              outletId: data.outletId,
              productId: sm.productId,
              variantId: sm.variantId ?? null,
            }
          });
          if (current) {
            await tx.inventory.update({
              where: { id: current.id },
              data: {
                qtyOnHand: (Number(current.qtyOnHand) + sm.qty).toString(),
                qtyAvailable: (Number(current.qtyAvailable) + sm.qty).toString(),
              },
            });
          }
        }
        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            movementType: sm.type,
            qty: sm.qty.toString(),
            productId: sm.productId,
            variantId: sm.variantId ?? null,
            outletId: data.outletId,
            referenceId: ret.id,
            referenceType: 'return',
            createdBy: userId,
          },
        });
      }

      // Log receipt
      await tx.receipt.create({
        data: { returnId: ret.id, receiptType: 'return', printedBy: userId },
      });

      return ret;
    });
  }

  /**
   * Process an Exchange (#88, #89, #90)
   */
  static async processExchange(userId: number, data: z.infer<typeof processExchangeSchema>) {
    return prisma.$transaction(async (tx: any) => {
      // 1. First process the return part
      const sale = await tx.sale.findUnique({
        where: { saleRef: data.saleRef },
        include: { lines: { include: { product: true, variant: true } } },
      });
      if (!sale) throw new Error('Original sale not found');

      let returnTotal = 0;
      let newItemsTotal = 0;
      const returnLinesData = [];
      const stockMovements = []; // combined for return and new items

      // Calculate return value + prep restocks
      for (const item of data.returnItems) {
        const saleLine = sale.lines.find((l: any) => l.id === item.saleLineId);
        if (!saleLine) throw new Error(`Sale line not found`);
        if (!saleLine.product.isReturnable) throw new Error(`Product non-returnable`);

        const refundAmt = Number(saleLine.unitPrice) * item.qty;
        returnTotal += refundAmt;

        returnLinesData.push({
          saleLineId: item.saleLineId,
          qtyReturned: item.qty.toString(),
          restock: item.restock,
        });

        stockMovements.push({
          type: item.restock ? 'return' : 'damaged',
          qtyChange: item.qty, // positive = add to stock
          productId: saleLine.productId,
          variantId: saleLine.variantId,
        });
      }

      // Calculate new items value + prep deductions
      for (const item of data.newItems) {
        // Fetch product to get tax rate
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { vatRate: true }
        });
        if (!product) throw new Error(`Product ${item.productId} not found`);

        const taxRate = product.vatRate ? Number(product.vatRate.rate) : Number(product.taxRate || 0);
        const lineVal = item.qty * item.price;
        const taxVal = lineVal * (taxRate / 100);
        
        newItemsTotal += lineVal; // Assuming price is net for internal calc, or adjustment needed if gross

        // Check stock availability
        const inv = await tx.inventory.findFirst({
          where: { outletId: data.outletId, productId: item.productId, variantId: item.variantId ?? null }
        });
        if (!inv || Number(inv.qtyAvailable) < item.qty) {
          throw new Error(`Insufficient stock for product ${item.productId}`);
        }

        stockMovements.push({
          type: 'sale', // standard deduction
          qtyChange: -item.qty, // negative = remove from stock
          productId: item.productId,
          variantId: item.variantId ?? null,
        });
      }

      const balanceDue = newItemsTotal - returnTotal; // positive = customer pays us
      
      // 2. Create foundational Return record 
      const lastReturn = await tx.return.findFirst({ orderBy: { id: 'desc' } });
      const returnRef = `RET-EX-${(lastReturn?.id || 0) + 1}-${Date.now().toString().slice(-4)}`;

      const ret = await tx.return.create({
        data: {
          originalSaleId: sale.id,
          returnRef,
          outletId: data.outletId,
          tillSessionId: data.tillSessionId,
          cashierId: userId,
          totalRefund: returnTotal.toString(),
          reason: data.reason || 'Exchange',
          action: 'exchange',
          lines: { create: returnLinesData },
        },
      });

      // 3. Create Exchange tracking record
      const lastExchange = await tx.exchange.findFirst({ orderBy: { id: 'desc' } });
      const exchangeRef = `EXC-${(lastExchange?.id || 0) + 1}-${Date.now().toString().slice(-4)}`;

      const exchangeData: any = {
        exchangeRef,
        returnId: ret.id,
        outletId: data.outletId,
        tillSessionId: data.tillSessionId,
        cashierId: userId,
        balanceDue: balanceDue.toString(),
        lines: {
          create: data.newItems.map(item => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            qty: item.qty.toString(),
            unitPrice: item.price.toString(),
            lineTotal: (item.qty * item.price).toString(),
          })),
        },
      };

      // Add payments tracking
      if (balanceDue > 0 && data.payments) {
        exchangeData.payments = {
          create: data.payments.map(p => ({
            method: p.method,
            amount: p.amount.toString(),
          })),
        };
      } else if (balanceDue < 0 && data.refundMethod) {
        // Log refund as negative payment or just track the refund method
        exchangeData.payments = {
          create: [{ method: data.refundMethod, amount: Math.abs(balanceDue).toString() }],
        };
      }

      const exchange = await tx.exchange.create({ data: exchangeData });

      // 4. Update Inventory
      for (const sm of stockMovements) {
        const current = await tx.inventory.findFirst({
          where: {
            outletId: data.outletId,
            productId: sm.productId,
            variantId: sm.variantId ?? null,
          }
        });
        if (current && sm.qtyChange !== 0) {
          await tx.inventory.update({
            where: { id: current.id },
            data: {
              qtyOnHand: (Number(current.qtyOnHand) + sm.qtyChange).toString(),
              qtyAvailable: (Number(current.qtyAvailable) + sm.qtyChange).toString(),
            },
          });
        }

        await tx.stockMovement.create({
          data: {
            movementType: sm.type, // 'return', 'damaged', 'sale'
            qty: sm.qtyChange.toString(),
            productId: sm.productId,
            variantId: sm.variantId ?? null,
            outletId: data.outletId,
            referenceId: sm.qtyChange > 0 ? ret.id : exchange.id, // linked to return or exchange
            referenceType: sm.qtyChange > 0 ? 'return' : 'exchange',
            createdBy: userId,
          },
        });
      }

      // Log receipt
      await tx.receipt.create({
        data: { returnId: ret.id, receiptType: 'exchange', printedBy: userId },
      });

      return { return: ret, exchange, balanceDue };
    });
  }

  /**
   * List returns & exchanges
   */
  static async getReturns() {
    return prisma.return.findMany({
      include: {
        sale: { select: { saleRef: true } },
        lines: { include: { saleLine: { include: { product: true, variant: true } } } },
        exchange: { include: { lines: { include: { product: true } } } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
