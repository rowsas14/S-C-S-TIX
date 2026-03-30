import { Request, Response } from 'express';
import { InventoryService } from './inventory.service';
import { stockAdjustmentSchema, stockTransferSchema } from './inventory.schema';
import { prisma } from '@/shared/prisma/client';
import { success, error } from '@/shared/utils/response';

export class InventoryController {
  static async adjustStock(req: any, res: Response) {
    try {
      const result = stockAdjustmentSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);

      const movement = await InventoryService.adjustStock(req.user.userId, result.data);
      return success(res, movement, 201);
    } catch (err) {
      console.error('Stock adjustment error:', err);
      return error(res, 'Could not adjust stock', 'SERVER_ERROR', 500);
    }
  }

  static async getInventory(req: Request, res: Response) {
    try {
      const outletId = parseInt(req.params.outletId);
      if (isNaN(outletId)) return error(res, 'Invalid outlet id', 'BAD_REQUEST', 400);

      const inventory = await InventoryService.getInventoryByOutlet(outletId);
      return success(res, inventory);
    } catch (err) {
      return error(res, 'Could not fetch inventory', 'SERVER_ERROR', 500);
    }
  }

  static async getMovements(req: any, res: Response) {
    try {
      const filters: any = {};
      const outletId = req.query.outletId ? parseInt(req.query.outletId as string) : null;
      const userRole = req.user.role?.toLowerCase();

      // Super Admins and Inventory Managers have full visibility
      const hasFullAccess = userRole === 'super_admin' || userRole === 'inventory_manager';

      if (!hasFullAccess) {
        // For other roles, use outlet IDs from token if available, or query DB
        let allowedIds = req.user.outletIds || [];
        
        if (allowedIds.length === 0) {
          const userOutlets = await prisma.userOutlet.findMany({
            where: { userId: Number(req.user.userId) }
          });
          allowedIds = userOutlets.map(uo => uo.outletId);
        }

        if (outletId) {
          if (!allowedIds.includes(outletId)) {
            return error(res, 'Unauthorized: You do not have access to this outlet', 'FORBIDDEN', 403);
          }
          filters.outletId = outletId;
        } else {
          // Default to all allowed outlets
          filters.outletId = { in: allowedIds };
        }
      } else if (outletId) {
        // Admin providing specific filter
        filters.outletId = outletId;
      }

      const movements = await InventoryService.getMovements(filters);
      return success(res, movements);
    } catch (err) {
      console.error('Fetch movements error:', err);
      return error(res, 'Could not fetch movements', 'SERVER_ERROR', 500);
    }
  }

  static async initiateTransfer(req: any, res: Response) {
    try {
      const result = stockTransferSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);

      const transfer = await InventoryService.initiateTransfer(req.user.userId, result.data);
      return success(res, transfer, 201);
    } catch (err: any) {
      console.error('INITIATE TRANSFER FAILED:', err);
      return error(res, err.message || 'Could not initiate transfer', 'SERVER_ERROR', 500);
    }
  }

  static async confirmTransfer(req: any, res: Response) {
    try {
      const transferId = parseInt(req.params.id);
      const transfer = await InventoryService.confirmTransfer(req.user.userId, transferId);
      return success(res, transfer);
    } catch (err: any) {
      return error(res, err.message || 'Could not confirm transfer', 'SERVER_ERROR', 500);
    }
  }

  static async getSummary(req: Request, res: Response) {
    try {
      const outletId = parseInt(req.params.outletId);
      const summary = await InventoryService.getInventorySummary(outletId);
      return success(res, summary);
    } catch (err) {
      return error(res, 'Could not fetch summary', 'SERVER_ERROR', 500);
    }
  }
}
