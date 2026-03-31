import { Request, Response } from 'express';
import { TillsService } from './tills.service';
import { createTillSchema, updateTillSchema } from './tills.schema';
import { success, error } from '../../shared/utils/response';
import { openSessionSchema, closeSessionSchema, cashMovementSchema } from './tills.schema';

export class TillsController {
  static async openSession(req: Request, res: Response) {
    try {
      const result = openSessionSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid float amount', 'BAD_REQUEST', 400, result.error.format());
      }
      const { tillId } = req.body;
      const { openingFloat } = result.data;
      const session = await TillsService.openSession((req as any).user.userId, parseInt(tillId), openingFloat);
      return success(res, session, 201);
    } catch (err: any) {
      if (err.message === 'SESSION_ALREADY_OPEN_ON_TILL') {
        return error(res, 'This till already has an open session.', 'CONFLICT', 400);
      }
      if (err.message === 'USER_ALREADY_HAS_OPEN_SESSION') {
        return error(res, 'You already have an open session on another till. Please close it first.', 'CONFLICT', 400);
      }
      return error(res, err.message, 'SESSION_ERROR', 400);
    }
  }

  static async closeSession(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.id);
      const result = closeSessionSchema.safeParse(req.body);
      if (!result.success) {
         return error(res, 'Invalid closing cash amount', 'BAD_REQUEST', 400, result.error.format());
      }
      const { closingCash } = result.data;
      const session = await TillsService.closeSession((req as any).user.userId, sessionId, closingCash);
      return success(res, session);
    } catch (err: any) {
      return error(res, err.message, 'SESSION_ERROR', 400);
    }
  }

  static async liftCash(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.id);
      const result = cashMovementSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      
      const { amount, reason } = result.data;
      const movement = await TillsService.recordCashMovement((req as any).user.userId, sessionId, 'lift', amount, reason);
      return success(res, movement, 201);
    } catch (err: any) {
      return error(res, err.message, 'MOVEMENT_ERROR', 400);
    }
  }

  static async dropCash(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.id);
      const result = cashMovementSchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      
      const { amount, reason } = result.data;
      const movement = await TillsService.recordCashMovement((req as any).user.userId, sessionId, 'drop', amount, reason);
      return success(res, movement, 201);
    } catch (err: any) {
      return error(res, err.message, 'MOVEMENT_ERROR', 400);
    }
  }

  static async getSessions(req: Request, res: Response) {
    try {
      const { tillId, status, from, to } = req.query;
      const sessions = await TillsService.getSessions({
        tillId: tillId ? parseInt(tillId as string) : undefined,
        status: status as 'open' | 'closed',
        from: from ? new Date(from as string) : undefined,
        to: to ? new Date(to as string) : undefined
      });
      return success(res, sessions);
    } catch (err: any) {
      return error(res, 'Could not fetch sessions', 'SERVER_ERROR', 500);
    }
  }

  static async getSessionDetails(req: Request, res: Response) {
    try {
      const sessionId = parseInt(req.params.id);
      const session = await TillsService.getSessionDetails(sessionId);
      if (!session) return error(res, 'Session not found', 'NOT_FOUND', 404);
      return success(res, session);
    } catch (err: any) {
      return error(res, 'Could not fetch session details', 'SERVER_ERROR', 500);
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
      }
  }
}

export default TillsController;
