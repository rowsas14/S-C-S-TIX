import { Request, Response } from 'express';
import { TillsService } from './tills.service';
import { createTillSchema, updateTillSchema } from './tills.schema';
import { success, error } from '../../shared/utils/response';

export class TillsController {
  static async openSession(req: Request, res: Response) {
    try {
      const { tillId, openingFloat } = req.body;
      const session = await TillsService.openSession((req as any).user.userId, tillId, openingFloat);
      return success(res, session, 201);
    } catch (err: any) {
      return error(res, err.message, 'SESSION_ERROR', 400);
    }
  }

  static async closeSession(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.id);
      const { closingCash } = req.body;
      const session = await TillsService.closeSession((req as any).user.id, sessionId, closingCash);
      return success(res, session);
    } catch (err: any) {
      return error(res, err.message, 'SESSION_ERROR', 400);
    }
  }

  static async getActiveSession(req: Request, res: Response) {
    try {
      const tillId = parseInt(req.params.tillId);
      const session = await TillsService.getActiveSession(tillId);
      return success(res, session);
    } catch (err: any) {
      return error(res, 'Could not fetch active session', 'SERVER_ERROR', 500);
    }
  }

  static async createTill(req: Request, res: Response) {
    try {
      const result = createTillSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const till = await TillsService.createTill(result.data);
      return success(res, till, 201);
    } catch (err: any) {
      if (err.message === 'TILL_NAME_DUPLICATE_IN_OUTLET') {
          return error(res, 'A till with this name already exists in this outlet.', 'DUPLICATE_NAME', 400);
      }
      return error(res, 'Could not create till', 'SERVER_ERROR', 500);
    }
  }

  static async getOutletTills(req: Request, res: Response) {
    try {
      const outletId = parseInt(req.params.id);
      const tills = await TillsService.getTillsByOutlet(outletId);
      return success(res, tills);
    } catch (err: any) {
      return error(res, 'Could not fetch tills', 'SERVER_ERROR', 500);
    }
  }

  static async updateTill(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const result = updateTillSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const till = await TillsService.updateTill(id, result.data);
      return success(res, till);
    } catch (err: any) {
      return error(res, 'Could not update till', 'SERVER_ERROR', 500);
    }
  }

  static async deleteTill(req: Request, res: Response) {
      try {
          const id = parseInt(req.params.id);
          await TillsService.deleteTill(id);
          return success(res, { message: 'Till deleted successfully' });
      } catch (err: any) {
          if (err.message === 'TILL_HAS_HISTORY_CANNOT_DELETE') {
              return error(res, 'Cannot delete a till that has session history. Deactivate it instead.', 'BUSINESS_RULE_VIOLATION', 400);
          }
          return error(res, 'Could not delete till', 'SERVER_ERROR', 500);
      }
  }
}
