import { Request, Response } from 'express';
import { OutletsService } from './outlets.service';
import { createOutletSchema, updateOutletSchema } from './outlets.schema';
import { success, error } from '../../shared/utils/response';

export class OutletsController {
  static async createOutlet(req: Request, res: Response) {
    try {
      const result = createOutletSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const outlet = await OutletsService.createOutlet(result.data);
      return success(res, outlet, 201);
    } catch (err: any) {
      return error(res, 'Could not create outlet', 'SERVER_ERROR', 500);
    }
  }

  static async getOutlets(req: Request, res: Response) {
    try {
      const venueId = req.query.venueId ? parseInt(req.query.venueId as string) : undefined;
      const outlets = await OutletsService.getOutlets(venueId);
      return success(res, outlets);
    } catch (err: any) {
      return error(res, 'Could not fetch outlets', 'SERVER_ERROR', 500);
    }
  }

  static async getOutlet(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const outlet = await OutletsService.getOutletById(id);
      if (!outlet) return error(res, 'Outlet not found', 'NOT_FOUND', 404);
      return success(res, outlet);
    } catch (err: any) {
      return error(res, 'Could not fetch outlet', 'SERVER_ERROR', 500);
    }
  }

  static async updateOutlet(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const result = updateOutletSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const outlet = await OutletsService.updateOutlet(id, result.data);
      return success(res, outlet);
    } catch (err: any) {
      if (err.message === 'OUTLET_HAS_OPEN_TILL_SESSIONS') {
        return error(res, 'Cannot deactivate an outlet that has an open till session.', 'BUSINESS_RULE_VIOLATION', 400);
      }
      return error(res, 'Could not update outlet', 'SERVER_ERROR', 500);
    }
  }

  static async deactivateOutlet(req: Request, res: Response) {
      try {
          const id = parseInt(req.params.id);
          const outlet = await OutletsService.updateOutlet(id, { status: 'inactive' });
          return success(res, outlet);
      } catch (err: any) {
          if (err.message === 'OUTLET_HAS_OPEN_TILL_SESSIONS') {
              return error(res, 'Cannot deactivate an outlet that has an open till session.', 'BUSINESS_RULE_VIOLATION', 400);
          }
          return error(res, 'Could not deactivate outlet', 'SERVER_ERROR', 500);
      }
  }
}
