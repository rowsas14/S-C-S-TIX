import { prisma } from '@/shared/prisma/client';
import { 
  addItemSchema, 
  applyDiscountSchema, 
  applyPromoSchema, 
  completeSaleSchema, 
  initSaleSchema, 
  updateItemSchema 
} from './sales.schema';
import { z } from 'zod';
import { Decimal } from '@prisma/client/runtime/library';

export class SalesService {

  /**
   * Initialize a new sale (Open Basket)
   */
  static async initSale(userId: number, data: z.infer<typeof initSaleSchema>) {
    const session = await prisma.tillSession.findUnique({
      where: { id: data.tillSessionId },
      include: { till: true }
    });

    if (!session) throw new Error('TILL_SESSION_NOT_FOUND');
    if (session.closedAt) throw new Error('TILL_SESSION_CLOSED');

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await prisma.sale.count({
      where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } }
    });
    
    // Add a random suffix to prevent collisions even if count is same
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const saleRef = `SAL-${dateStr}-${(count + 1).toString().padStart(4, '0')}-${suffix}`;

    return prisma.sale.create({
      data: {
        saleRef,
        outlet: { connect: { id: session.till.outletId } },
        session: { connect: { id: data.tillSessionId } },
        cashierId: userId,
        status: 'active',
        subtotal: 0,
        tax: 0,
        total: 0,
      }
    });
  }

  /**
   * Add Item to Basket (Barcode or ID)
   */
  static async addItem(saleId: number, data: z.infer<typeof addItemSchema>) {
    const sale = await prisma.sale.findUnique({ 
      where: { id: saleId },
      include: { lines: true } 
    });
    if (!sale) throw new Error('SALE_NOT_FOUND');
    if (sale.status !== 'active') throw new Error('SALE_NOT_ACTIVE');

    let productId = data.productId;
    let variantId = data.variantId;

    // 1. Resolve product/variant if barcode provided
    if (data.barcode) {
      const bRecord = await prisma.productBarcode.findUnique({
        where: { barcode: data.barcode },
        include: { product: true, variant: true }
      });
      if (!bRecord) throw new Error('BARCODE_NOT_FOUND');
      productId = bRecord.productId ?? undefined;
      variantId = bRecord.variantId;
    }

    if (!productId) throw new Error('PRODUCT_REQUIRED');

    // 2. Get Product/Variant details and Pricing
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { vatRate: true }
    });
    if (!product) throw new Error('PRODUCT_NOT_FOUND');

    let unitPrice = product.retailPrice;
    let vatRateId = product.vatRateId;
    let vatPercent = product.vatRate?.ratePercent || new Decimal(0);

    if (variantId) {
      const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
      if (!variant) throw new Error('VARIANT_NOT_FOUND');
      if (variant.retailPrice) unitPrice = variant.retailPrice;
    }

    // 3. Stock Check (qtyAvailable)
    const inv = await prisma.inventory.findFirst({
      where: {
        outletId: sale.outletId,
        productId,
        variantId: variantId ?? null
      }
    });

    const currentQtyInBasket = sale.lines.find(l => 
      l.productId === productId && l.variantId === (variantId ?? null)
    )?.qty || new Decimal(0);

    const totalRequested = Number(currentQtyInBasket) + data.qty;
    if (!inv || Number(inv.qtyAvailable) < totalRequested) {
      throw new Error(`INSUFFICIENT_STOCK: Only ${inv?.qtyAvailable || 0} available.`);
    }

    // 4. Upsert SaleLine
    const existingLine = sale.lines.find(l => 
      l.productId === productId && l.variantId === (variantId ?? null)
    );

    if (existingLine) {
      await prisma.saleLine.update({
        where: { id: existingLine.id },
        data: { 
          qty: totalRequested.toString(),
          lineTotal: (totalRequested * Number(unitPrice)).toString()
        }
      });
    } else {
      await prisma.saleLine.create({
        data: {
          saleId,
          productId,
          variantId: variantId ?? null,
          qty: data.qty.toString(),
          unitPrice: unitPrice.toString(),
          lineTotal: (data.qty * Number(unitPrice)).toString(),
          vatRateId
        }
      });
    }

    // 5. Update Sale Totals
    return this.calculateTotals(saleId);
  }

  /**
   * Update Item Qty
   */
  static async updateItem(saleId: number, lineId: number, data: z.infer<typeof updateItemSchema>) {
    const sale = await prisma.sale.findUnique({ where: { id: saleId } });
    if (!sale || sale.status !== 'active') throw new Error('CANNOT_UPDATE_INACTIVE_SALE');

    if (data.qty <= 0) {
      await prisma.saleLine.delete({ where: { id: lineId } });
    } else {
      const line = await prisma.saleLine.findUnique({ where: { id: lineId } });
      if (!line) throw new Error('LINE_NOT_FOUND');

      // Check stock
      const inv = await prisma.inventory.findFirst({
        where: {
          outletId: sale.outletId,
          productId: line.productId!,
          variantId: line.variantId
        }
      });
      if (!inv || Number(inv.qtyAvailable) < data.qty) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      await prisma.saleLine.update({
        where: { id: lineId },
        data: { 
          qty: data.qty.toString(),
          lineTotal: (data.qty * Number(line.unitPrice)).toString()
        }
      });
    }

    return this.calculateTotals(saleId);
  }

  /**
   * Recalculate Sale Totals (Subtotal, Tax, Final Total)
   */
  static async calculateTotals(saleId: number) {
    const sale = await prisma.sale.findUnique({
      where: { id: saleId },
      include: { 
        lines: { include: { vatRate: true } },
        discounts: true 
      }
    });
    if (!sale) throw new Error('SALE_NOT_FOUND');

    let subtotal = 0;
    let taxTotal = 0;

    for (const line of sale.lines) {
      const lineGross = Number(line.lineTotal);
      const vatPercent = line.vatRate?.ratePercent ? Number(line.vatRate.ratePercent) : 0;
      
      // Net Price Calculation (assuming lineTotal is user-facing GROSS)
      const lineNet = lineGross / (1 + (vatPercent / 100));
      const lineVat = lineGross - lineNet;

      subtotal += lineNet;
      taxTotal += lineVat;

      // Sync line record with net/vat
      await prisma.saleLine.update({
        where: { id: line.id },
        data: {
          netPrice: lineNet.toString(),
          vatAmount: lineVat.toString()
        }
      });
    }

    let discountTotal = 0;
    for (const d of sale.discounts) {
      if (d.discountType === 'percentage') {
        discountTotal += (subtotal + taxTotal) * (Number(d.amount) / 100);
      } else {
        discountTotal += Number(d.amount);
      }
    }

    const finalTotal = (subtotal + taxTotal) - discountTotal;

    return prisma.sale.update({
      where: { id: saleId },
      data: {
        subtotal: subtotal.toString(),
        tax: taxTotal.toString(),
        discount: discountTotal.toString(),
        total: finalTotal.toString()
      },
      include: { 
        lines: { 
          include: { 
            product: { select: { id: true, name: true, sku: true } },
            variant: { select: { id: true, variantName: true, sku: true } }
          } 
        }, 
        discounts: true 
      }
    });
  }

  /**
   * Apply Manual Discount
   */
  static async applyDiscount(saleId: number, userId: number, data: z.infer<typeof applyDiscountSchema>) {
    await prisma.saleDiscount.create({
      data: {
        saleId,
        discountType: data.discountType,
        amount: data.amount.toString(),
        reason: data.reason,
        appliedBy: userId
      }
    });

    return this.calculateTotals(saleId);
  }

  /**
   * Apply Promo Code
   */
  static async applyPromo(saleId: number, data: z.infer<typeof applyPromoSchema>) {
    const promo = await prisma.promotion.findUnique({ where: { code: data.code } });
    if (!promo || promo.status !== 'active') throw new Error('PROMO_INVALID');
    
    const now = new Date();
    if (now < promo.validFrom || now > promo.validTo) throw new Error('PROMO_EXPIRED');

    await prisma.saleDiscount.create({
      data: {
        saleId,
        discountType: promo.discountType,
        amount: promo.discountValue.toString(),
        reason: `Promo Code: ${data.code}`,
        promoId: promo.id
      }
    });

    return this.calculateTotals(saleId);
  }

  /**
   * Complete Sale (Checkout)
   */
  static async completeSale(saleId: number, userId: number, data: z.infer<typeof completeSaleSchema>) {
    const sale = await prisma.sale.findUnique({
      where: { id: saleId },
      include: { lines: true }
    });

    if (!sale || sale.status !== 'active' && sale.status !== 'suspended') {
      throw new Error('SALE_NOT_POCKETABLE');
    }

    const totalPaid = data.payments.reduce((sum, p) => sum + p.amount, 0);
    if (Math.abs(totalPaid - Number(sale.total)) > 0.01) {
      throw new Error(`PAYMENT_MISMATCH: Paid ${totalPaid}, Required ${sale.total}`);
    }

    return prisma.$transaction(async (tx) => {
      // 1. Final Stock Check and Deduction
      for (const line of sale.lines) {
        const inv = await tx.inventory.findFirst({
          where: {
            outletId: sale.outletId,
            productId: line.productId!,
            variantId: line.variantId
          }
        });

        if (!inv || Number(inv.qtyAvailable) < Number(line.qty)) {
          throw new Error(`OUT_OF_STOCK: ${line.productId}`);
        }

        // Deduct
        await tx.inventory.update({
          where: { id: inv.id },
          data: {
            qtyOnHand: (Number(inv.qtyOnHand) - Number(line.qty)).toString(),
            qtyAvailable: (Number(inv.qtyAvailable) - Number(line.qty)).toString()
          }
        });

        // Stock Movement
        await tx.stockMovement.create({
          data: {
            movementType: 'sale',
            qty: (-Number(line.qty)).toString(),
            productId: line.productId!,
            variantId: line.variantId,
            outletId: sale.outletId,
            referenceId: sale.id,
            referenceType: 'sale',
            createdBy: userId
          }
        });
      }

      // 2. Record Payments
      await tx.salePayment.createMany({
        data: data.payments.map(p => ({
          saleId,
          method: p.method,
          amount: p.amount.toString()
        }))
      });

      // 3. Create Receipt
      await tx.receipt.create({
        data: {
          saleId,
          receiptType: 'sale',
          printedBy: userId
        }
      });

      // 4. Update Status
      return tx.sale.update({
        where: { id: saleId },
        data: { status: 'completed' },
        include: { 
          lines: { 
            include: { 
              product: { select: { id: true, name: true, sku: true } },
              variant: { select: { id: true, variantName: true, sku: true } }
            } 
          }, 
          payments: true, 
          discounts: true 
        }
      });
    });
  }

  /**
   * Void Sale (Supervisor)
   */
  static async voidSale(saleId: number, userId: number) {
    const sale = await prisma.sale.findUnique({
      where: { id: saleId },
      include: { lines: true }
    });

    if (!sale || sale.status !== 'completed') throw new Error('ONLY_COMPLETED_SALES_CAN_BE_VOIDED');

    return prisma.$transaction(async (tx) => {
      // Restore stock
      for (const line of sale.lines) {
        const inv = await tx.inventory.findFirst({
          where: {
            outletId: sale.outletId,
            productId: line.productId!,
            variantId: line.variantId
          }
        });

        if (inv) {
          await tx.inventory.update({
            where: { id: inv.id },
            data: {
              qtyOnHand: (Number(inv.qtyOnHand) + Number(line.qty)).toString(),
              qtyAvailable: (Number(inv.qtyAvailable) + Number(line.qty)).toString()
            }
          });
        }

        await tx.stockMovement.create({
          data: {
            movementType: 'void',
            qty: Number(line.qty).toString(),
            productId: line.productId!,
            variantId: line.variantId,
            outletId: sale.outletId,
            referenceId: sale.id,
            referenceType: 'void',
            createdBy: userId
          }
        });
      }

      return tx.sale.update({
        where: { id: saleId },
        data: { status: 'voided' }
      });
    });
  }
  /**
   * Get Suspended Sales
   */
  static async getSuspendedSales(tillSessionId: number) {
    return prisma.sale.findMany({
      where: { tillSessionId, status: 'suspended' },
      include: {
        lines: {
          include: {
            product: { select: { id: true, name: true, sku: true } },
            variant: { select: { id: true, variantName: true, sku: true } }
          }
        },
        discounts: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Suspend / Resume
   */
  static async setStatus(saleId: number, status: 'active' | 'suspended') {
    return prisma.sale.update({
      where: { id: saleId },
      data: { status },
      include: {
        lines: {
          include: {
            product: { select: { id: true, name: true, sku: true } },
            variant: { select: { id: true, variantName: true, sku: true } }
          }
        },
        discounts: true
      }
    });
  }

  /**
   * Get Receipt Data
   */
  static async getReceiptData(saleId: number) {
    return prisma.sale.findUnique({
      where: { id: saleId },
      include: {
        lines: {
          include: {
            product: { select: { name: true, sku: true } },
            variant: { select: { variantName: true, sku: true } }
          }
        },
        payments: true,
        discounts: true,
        outlet: { select: { name: true } },
        session: { include: { openedByUser: { select: { name: true } } } }
      }
    });
  }

  /**
   * Search Completed Sales
   */
  static async searchSales(query: string, outletId?: number) {
    return prisma.sale.findMany({
      where: {
        saleRef: { contains: query },
        status: 'completed',
        ...(outletId ? { outletId } : {})
      },
      include: {
        payments: { select: { method: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  }
}
