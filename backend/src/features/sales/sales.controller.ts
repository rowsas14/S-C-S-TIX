import { Request, Response } from 'express';
import { success } from '../../shared/utils/response';
import { SalesService } from './sales.service';
import { 
  addItemSchema, 
  applyDiscountSchema, 
  applyPromoSchema, 
  completeSaleSchema, 
  initSaleSchema, 
  updateItemSchema 
} from './sales.schema';

export class SalesController {

  static async initSale(req: Request, res: Response) {
    try {
      const data = initSaleSchema.parse(req.body);
      const sale = await SalesService.initSale((req as any).user.userId, data);
      return success(res, sale, 201);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async addItem(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const data = addItemSchema.parse(req.body);
      const sale = await SalesService.addItem(saleId, data);
      return success(res, sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async updateItem(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const lineId = parseInt(req.params.lineId);
      const data = updateItemSchema.parse(req.body);
      const sale = await SalesService.updateItem(saleId, lineId, data);
      return success(res, sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async applyDiscount(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const data = applyDiscountSchema.parse(req.body);
      const sale = await SalesService.applyDiscount(saleId, (req as any).user.userId, data);
      res.json(sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async applyPromo(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const data = applyPromoSchema.parse(req.body);
      const sale = await SalesService.applyPromo(saleId, data);
      res.json(sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async suspendSale(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const sale = await SalesService.setStatus(saleId, 'suspended');
      res.json(sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async resumeSale(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const sale = await SalesService.setStatus(saleId, 'active');
      res.json(sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async getSuspendedSales(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const sales = await SalesService.getSuspendedSales(sessionId);
      return success(res, sales);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async completeSale(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const data = completeSaleSchema.parse(req.body);
      const sale = await SalesService.completeSale(saleId, (req as any).user.userId, data);
      return success(res, sale);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async voidSale(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const result = await SalesService.voidSale(saleId, (req as any).user.userId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async getReceipt(req: Request, res: Response) {
    try {
      const saleId = parseInt(req.params.id);
      const data = await SalesService.getReceiptData(saleId);
      res.json(data);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }

  static async searchSales(req: Request, res: Response) {
    try {
      const { q } = req.query;
      const sales = await SalesService.searchSales(q as string);
      return success(res, sales);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
