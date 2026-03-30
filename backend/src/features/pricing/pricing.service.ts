import { prisma } from '@/shared/prisma/client';
import {
  setOutletPriceSchema,
  createPromotionSchema,
  validatePromoSchema,
  manualDiscountSchema,
  priceOverrideSchema,
  createPromotionRequestSchema,
  resolvePromotionRequestSchema,
} from './pricing.schema';
import { z } from 'zod';

const outletPricingModel = prisma.outletPricing as any;
const promotionModel = prisma.promotion as any;
const promotionRequestModel = (prisma as any).promotionRequest;

export class PricingService {

  /**
   * #78 — Price Resolution Logic
   * Priority: active promo price → outlet price → standard retail price
   */
  static async resolvePrice(outletId: number, productId: number, variantId?: number | null) {
    const now = new Date();

    // 1. Check for active auto-apply promotion (no code)
    const promo = await promotionModel.findFirst({
      where: {
        status: 'active',
        code: null,
        validFrom: { lte: now },
        validTo: { gte: now },
        OR: [
          { productId: null },
          { productId },
        ],
      },
      orderBy: { discountValue: 'desc' },
    });

    // 2. Get product base price
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { retailPrice: true },
    });

    if (!product) throw new Error('Product not found');

    let basePrice = Number(product.retailPrice);

    // If variant, check variant price
    if (variantId) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: variantId },
        select: { retailPrice: true },
      });
      if (variant?.retailPrice) basePrice = Number(variant.retailPrice);
    }

    // 3. Check outlet-specific price
    const outletPrice = await outletPricingModel.findFirst({
      where: {
        outletId,
        productId,
        variantId: variantId ?? null,
      },
    });

    if (outletPrice) {
      basePrice = Number(outletPrice.price);
    }

    // 4. Apply promo if exists
    let finalPrice = basePrice;
    let appliedPromo = null;

    if (promo) {
      if (promo.discountType === 'percentage') {
        finalPrice = basePrice * (1 - Number(promo.discountValue) / 100);
      } else {
        finalPrice = Math.max(0, basePrice - Number(promo.discountValue));
      }
      appliedPromo = {
        id: promo.id,
        name: promo.name,
        discountType: promo.discountType,
        discountValue: Number(promo.discountValue),
      };
    }

    return {
      productId,
      variantId,
      standardPrice: Number(product.retailPrice),
      outletPrice: outletPrice ? Number(outletPrice.price) : null,
      promoApplied: appliedPromo,
      finalPrice: Math.round(finalPrice * 100) / 100,
    };
  }

  /**
   * #73 — Get Outlet Pricing overrides
   */
  static async getOutletPricing(outletId: number) {
    return outletPricingModel.findMany({
      where: { outletId },
      include: {
        product: { select: { name: true, sku: true, retailPrice: true } },
        variant: { select: { variantName: true, sku: true, retailPrice: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * #73 — Set Outlet-Specific Price
   */
  static async setOutletPrice(data: z.infer<typeof setOutletPriceSchema>) {
    const existing = await outletPricingModel.findFirst({
      where: {
        outletId: data.outletId,
        productId: data.productId,
        variantId: data.variantId ?? null,
      },
    });

    if (existing) {
      return outletPricingModel.update({
        where: { id: existing.id },
        data: { price: data.price.toString() },
      });
    } else {
      return outletPricingModel.create({
        data: {
          outletId: data.outletId,
          productId: data.productId,
          variantId: data.variantId ?? null,
          price: data.price.toString(),
        },
      });
    }
  }

  /**
   * #73 — Delete outlet price override (revert to standard)
   */
  static async deleteOutletPrice(id: number) {
    return outletPricingModel.delete({ where: { id } });
  }

  /**
   * #74 — Create Promotion
   */
  static async createPromotion(userId: number, role: string, data: z.infer<typeof createPromotionSchema>) {
    const status = role === 'cashier' ? 'pending_approval' : 'active';
    return promotionModel.create({
      data: {
        name: data.name,
        code: data.code?.toUpperCase() || null,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        minOrderValue: data.minOrderValue?.toString() || null,
        productId: data.productId ?? null,
        validFrom: new Date(data.validFrom),
        validTo: new Date(data.validTo),
        createdBy: userId,
        status,
      },
    });
  }

  /**
   * List all promotions
   */
  static async getPromotions() {
    return promotionModel.findMany({ orderBy: { createdAt: 'desc' } });
  }

  /**
   * Update promotion status
   */
  static async updatePromotionStatus(id: number, status: string) {
    return promotionModel.update({
      where: { id },
      data: { status },
    });
  }

  /**
   * #75 — Validate Promo Code
   * Case-insensitive, check dates
   */
  static async validatePromoCode(code: string, total?: number) {
    const now = new Date();
    const promo = await promotionModel.findFirst({
      where: {
        code: code.toUpperCase(),
        status: 'active',
        validFrom: { lte: now },
        validTo: { gte: now },
      },
    });

    if (!promo) throw new Error('Invalid or expired promo code');

    if (promo.minOrderValue && total && total < Number(promo.minOrderValue)) {
      throw new Error(`Minimum order value is $${Number(promo.minOrderValue).toFixed(2)}`);
    }

    return {
      id: promo.id,
      name: promo.name,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: Number(promo.discountValue),
    };
  }

  /**
   * #76 — Manual Discount (supervisor)
   */
  static async applyManualDiscount(userId: number, data: z.infer<typeof manualDiscountSchema>) {
    return (prisma.saleDiscount as any).create({
      data: {
        saleId: data.saleId,
        discountType: data.discountType,
        amount: data.amount.toString(),
        reason: data.reason || 'Manual discount',
        appliedBy: userId,
      },
    });
  }

  /**
   * #77 — Price Override (supervisor) + audit log
   */
  static async overridePrice(userId: number, data: z.infer<typeof priceOverrideSchema>) {
    const line = await prisma.saleLine.findUnique({ where: { id: data.saleLineId } });
    if (!line) throw new Error('Sale line not found');

    const oldPrice = Number(line.unitPrice);

    // Update the line price
    await prisma.saleLine.update({
      where: { id: data.saleLineId },
      data: {
        unitPrice: data.newPrice.toString(),
        lineTotal: (Number(line.qty) * data.newPrice).toString(),
      },
    });

    // Log to audit trail
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'price_override',
        module: 'sales',
        oldValue: { unitPrice: oldPrice },
        newValue: { unitPrice: data.newPrice, reason: data.reason },
        referenceId: data.saleLineId,
        referenceType: 'sale_line',
      },
    });

    return { saleLineId: data.saleLineId, oldPrice, newPrice: data.newPrice };
  }

  /**
   * Promotion Requests
   */
  static async createPromotionRequest(userId: number, data: z.infer<typeof createPromotionRequestSchema>) {
    if (!promotionRequestModel) throw new Error('PromotionRequest model not found in Prisma');
    return promotionRequestModel.create({
      data: {
        type: data.type,
        productId: data.productId,
        variantId: data.variantId,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        referenceValue: data.referenceValue ? data.referenceValue.toString() : null,
        quantity: data.quantity ? data.quantity.toString() : null,
        cartData: data.cartData || null,
        reason: data.reason,
        notes: data.notes,
        requestedBy: userId,
        status: 'pending'
      }
    });
  }

  static async getPendingPromotionRequests() {
    if (!promotionRequestModel) throw new Error('PromotionRequest model not found in Prisma');
    return promotionRequestModel.findMany({
      where: { status: 'pending' },
      include: {
        requester: { select: { name: true } },
        product: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async resolvePromotionRequest(userId: number, id: number, status: 'approved' | 'rejected') {
    if (!promotionRequestModel) throw new Error('PromotionRequest model not found in Prisma');
    return promotionRequestModel.update({
      where: { id },
      data: {
        status,
        resolvedBy: userId,
        resolvedAt: new Date()
      }
    });
  }

  static async getMyPromotionRequests(userId: number) {
    if (!promotionRequestModel) {
      console.error('Prisma model "promotionRequest" is missing!');
      throw new Error('Promotion system database model not initialized');
    }
    // Only return requests from the last 30 minutes to keep polling efficient
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    return promotionRequestModel.findMany({
      where: {
        requestedBy: userId,
        createdAt: { gte: thirtyMinutesAgo }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
