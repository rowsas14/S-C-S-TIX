import { Request, Response } from 'express';
import { ReturnsService } from './returns.service';
import { processReturnSchema, processExchangeSchema } from './returns.schema';

export class ReturnsController {
  static async processReturn(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const data = processReturnSchema.parse(req.body);
      const result = await ReturnsService.processReturn(userId, data);
      res.status(201).json({ status: 'success', data: result });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async processExchange(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const data = processExchangeSchema.parse(req.body);
      const result = await ReturnsService.processExchange(userId, data);
      res.status(201).json({ status: 'success', data: result });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  static async getReturns(req: Request, res: Response) {
    try {
      const returns = await ReturnsService.getReturns();
      res.json({ status: 'success', data: returns });
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}
