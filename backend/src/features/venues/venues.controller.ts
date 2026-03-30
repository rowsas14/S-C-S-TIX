import { Request, Response } from 'express';
import { VenuesService } from './venues.service';
import { createVenueSchema, updateVenueSchema } from './venues.schema';
import { success, error } from '../../shared/utils/response';

export class VenuesController {
  static async createVenue(req: any, res: Response) {
    try {
      const result = createVenueSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const venue = await VenuesService.createVenue(result.data, req.user.id);
      return success(res, venue, 201);
    } catch (err: any) {
      return error(res, 'Could not create venue', 'SERVER_ERROR', 500);
    }
  }

  static async getVenues(req: Request, res: Response) {
    try {
      const venues = await VenuesService.getVenues();
      return success(res, venues);
    } catch (err: any) {
      return error(res, 'Could not fetch venues', 'SERVER_ERROR', 500);
    }
  }

  static async getVenue(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const venue = await VenuesService.getVenueById(id);
      if (!venue) return error(res, 'Venue not found', 'NOT_FOUND', 404);
      return success(res, venue);
    } catch (err: any) {
      return error(res, 'Could not fetch venue', 'SERVER_ERROR', 500);
    }
  }

  static async updateVenue(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const result = updateVenueSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400, result.error.format());
      }

      const venue = await VenuesService.updateVenue(id, result.data);
      return success(res, venue);
    } catch (err: any) {
      if (err.message === 'VENUE_HAS_ACTIVE_OUTLETS') {
        return error(res, 'Cannot deactivate a venue with active outlets. Deactivate outlets first.', 'BUSINESS_RULE_VIOLATION', 400);
      }
      return error(res, 'Could not update venue', 'SERVER_ERROR', 500);
    }
  }

  static async deactivateVenue(req: Request, res: Response) {
      // Just an alias for PATCH update with status=inactive
      try {
          const id = parseInt(req.params.id);
          const venue = await VenuesService.updateVenue(id, { status: 'inactive' });
          return success(res, venue);
      } catch (err: any) {
          if (err.message === 'VENUE_HAS_ACTIVE_OUTLETS') {
              return error(res, 'Cannot deactivate a venue with active outlets. Deactivate outlets first.', 'BUSINESS_RULE_VIOLATION', 400);
          }
          return error(res, 'Could not deactivate venue', 'SERVER_ERROR', 500);
      }
  }
}
