import { Request, Response } from 'express';
import { PricingService } from './pricing.service';
import {
  setOutletPriceSchema,
  createPromotionSchema,
  validatePromoSchema,
  manualDiscountSchema,
  priceOverrideSchema,
  createPromotionRequestSchema,
  resolvePromotionRequestSchema,
} from './pricing.schema';

export class PricingController {
  static async resolvePrice(req: Request, res: Response) {
    try {
      const outletId = Number(req.params.outletId);
      const productId = Number(req.params.productId);
      const variantId = req.query.variantId ? Number(req.query.variantId) : null;
      const result = await PricingService.resolvePrice(outletId, productId, variantId);
      res.json({ status: 'success', data: result });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  // Outlet Pricing
  static async getOutletPricing(req: Request, res: Response) {
    try {
      const outletId = Number(req.params.outletId);
      const prices = await PricingService.getOutletPricing(outletId);
      res.json(prices);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async setOutletPrice(req: Request, res: Response) {
    try {
      const data = setOutletPriceSchema.parse(req.body);
      const result = await PricingService.setOutletPrice(data);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async deleteOutletPrice(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await PricingService.deleteOutletPrice(id);
      res.json({ message: 'Outlet price deleted' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Promotions
  static async createPromotion(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const role = (req as any).user.role;
      const data = createPromotionSchema.parse(req.body);
      const promo = await PricingService.createPromotion(userId, role, data);
      res.status(201).json(promo);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getPromotions(req: Request, res: Response) {
    try {
      const promos = await PricingService.getPromotions();
      res.json(promos);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updatePromotionStatus(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const result = await PricingService.updatePromotionStatus(id, status);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async validatePromoCode(req: Request, res: Response) {
    try {
      const data = validatePromoSchema.parse(req.body);
      const promo = await PricingService.validatePromoCode(data.code, data.total);
      res.json({ status: 'success', data: promo });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  // Manual Discount
  static async applyManualDiscount(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const data = manualDiscountSchema.parse(req.body);
      const result = await PricingService.applyManualDiscount(userId, data);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Price Override
  static async overridePrice(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const data = priceOverrideSchema.parse(req.body);
      const result = await PricingService.overridePrice(userId, data);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Promotion Requests
  static async createPromotionRequest(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const data = createPromotionRequestSchema.parse(req.body);
      const result = await PricingService.createPromotionRequest(userId, data);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async getPendingPromotionRequests(req: Request, res: Response) {
    try {
      const result = await PricingService.getPendingPromotionRequests();
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  static async resolvePromotionRequest(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const id = Number(req.params.id);
      const { status } = resolvePromotionRequestSchema.parse(req.body);
      const result = await PricingService.resolvePromotionRequest(userId, id, status);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async getMyPromotionRequests(req: Request, res: Response) {
    try {
      const userId = Number((req as any).user.userId);
      const result = await PricingService.getMyPromotionRequests(userId);
      res.json(result);
    } catch (error: any) {
      console.error('Error in getMyPromotionRequests:', error);
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}
