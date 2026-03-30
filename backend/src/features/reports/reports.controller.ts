import { Request, Response } from 'express';
import { ReportsService } from './reports.service';
import { success, error } from '@/shared/utils/response';

export class ReportsController {
  static async getDashboardStats(req: any, res: Response) {
    try {
      const userRole = req.user.role?.toLowerCase();
      const hasFullAccess = userRole === 'super_admin' || userRole === 'inventory_manager';
      
      let outletIds = undefined;
      if (!hasFullAccess) {
        outletIds = req.user.outletIds || [];
      } else if (req.query.outletId) {
        outletIds = [parseInt(req.query.outletId as string)];
      }

      const payload = await ReportsService.getMasterDashboardPayload(outletIds);

      return success(res, payload);
    } catch (err) {
      console.error('Dashboard stats error:', err);
      return error(res, 'Failed to fetch dashboard statistics', 'SERVER_ERROR', 500);
    }
  }

  static async getTransactionHistory(req: any, res: Response) {
    try {
      const userRole = req.user.role?.toLowerCase();
      const hasFullAccess = userRole === 'super_admin' || userRole === 'inventory_manager';
      
      let outletIds = undefined;
      if (!hasFullAccess) {
        outletIds = req.user.outletIds || [];
      } else if (req.query.outletId) {
        outletIds = [parseInt(req.query.outletId as string)];
      }

      const limit = Number(req.query.limit) || 20;
      const transactions = await ReportsService.getRecentTransactions(limit, outletIds);
      return success(res, transactions);
    } catch (err) {
      console.error('Transaction history error:', err);
      return error(res, 'Failed to fetch transaction history', 'SERVER_ERROR', 500);
    }
  }

  static async getPerformanceReport(req: Request, res: Response) {
    try {
      const { start, end } = req.query;
      const startDate = start ? new Date(start as string) : new Date();
      const endDate = end ? new Date(end as string) : new Date();
      
      const summary = await ReportsService.getSalesSummary(startDate, endDate);
      return success(res, summary);
    } catch (err) {
      return error(res, 'Failed to fetch performance report', 'SERVER_ERROR', 500);
    }
  }
}
