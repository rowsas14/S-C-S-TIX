import { Request, Response } from 'express';
import { StocktakeService } from './stocktake.service';
import { startStocktakeSchema, countLineSchema } from './stocktake.schema';
import { success, error } from '@/shared/utils/response';

export class StocktakeController {
  static async startStocktake(req: any, res: Response) {
    try {
      const result = startStocktakeSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);

      const stocktake = await StocktakeService.startStocktake(req.user.userId, result.data.outletId);
      return success(res, stocktake, 201);
    } catch (err: any) {
      return error(res, err.message || 'Could not start stocktake', 'SERVER_ERROR', 500);
    }
  }

  static async getStocktake(req: any, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return error(res, 'Invalid stocktake ID', 'BAD_REQUEST', 400);

      const stocktake = await StocktakeService.getStocktake(req.user.userId, id);
      return success(res, stocktake);
    } catch (err: any) {
      return error(res, err.message || 'Could not fetch stocktake', 'SERVER_ERROR', 500);
    }
  }

  static async getActiveStocktake(req: any, res: Response) {
    try {
      const outletId = parseInt(req.params.outletId);
      if (isNaN(outletId)) return error(res, 'Invalid outlet ID', 'BAD_REQUEST', 400);

      const stocktake = await StocktakeService.getActiveStocktake(req.user.userId, outletId);
      return success(res, stocktake);
    } catch (err: any) {
      return error(res, err.message || 'Could not fetch active stocktake', 'SERVER_ERROR', 500);
    }
  }

  static async countLine(req: any, res: Response) {
    try {
      const lineId = parseInt(req.params.lineId);
      if (isNaN(lineId)) return error(res, 'Invalid line ID', 'BAD_REQUEST', 400);

      const result = countLineSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);

      const line = await StocktakeService.countLine(req.user.userId, lineId, result.data.countedQty);
      return success(res, line);
    } catch (err: any) {
      return error(res, err.message || 'Could not update count', 'SERVER_ERROR', 500);
    }
  }

  static async getVarianceReport(req: any, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return error(res, 'Invalid stocktake ID', 'BAD_REQUEST', 400);

      const report = await StocktakeService.getVarianceReport(req.user.userId, id);
      return success(res, report);
    } catch (err: any) {
      return error(res, err.message || 'Could not generate variance report', 'SERVER_ERROR', 500);
    }
  }

  static async completeStocktake(req: any, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return error(res, 'Invalid stocktake ID', 'BAD_REQUEST', 400);

      const result = await StocktakeService.completeStocktake(req.user.userId, id);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message || 'Could not complete stocktake', 'SERVER_ERROR', 500);
    }
  }
}
