import { Request, Response } from 'express';
import { VatService } from './vat.service';
import { vatRateSchema, updateVatRateSchema } from './vat.schema';

export class VatController {
  static async getAll(req: Request, res: Response) {
    try {
      const activeOnly = req.query.active === 'true';
      const rates = await VatService.getAllRates(activeOnly);
      res.json({ status: 'success', data: rates });
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const data = vatRateSchema.parse(req.body);
      const rate = await VatService.createRate(data);
      res.status(201).json({ status: 'success', data: rate });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const data = updateVatRateSchema.parse(req.body);
      const rate = await VatService.updateRate(id, data);
      res.json({ status: 'success', data: rate });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await VatService.deleteRate(id);
      res.json({ status: 'success', message: 'VAT rate deleted' });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async getReport(req: any, res: Response) {
    try {
      const userRole = req.user.role?.toLowerCase();
      const hasFullAccess = userRole === 'super_admin' || userRole === 'inventory_manager';
      
      const startDate = new Date(req.query.startDate as string || Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = new Date(req.query.endDate as string || Date.now());
      
      let outletIds = undefined;
      if (!hasFullAccess) {
        outletIds = req.user.outletIds || [];
      } else if (req.query.outletId) {
        outletIds = [parseInt(req.query.outletId as string)];
      }

      const report = await VatService.generateVatReport(startDate, endDate, outletIds);
      res.json({ status: 'success', data: report });
    } catch (error: any) {
      console.error('VAT Report error:', error);
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}
