import { PrismaClient } from '@prisma/client';
import { createVenueSchema, updateVenueSchema } from './venues.schema';
import { z } from 'zod';

const prisma = new PrismaClient();

export class VenuesService {
  static async createVenue(data: z.infer<typeof createVenueSchema>, userId: number) {
    return prisma.venue.create({
      data: {
        ...data,
        createdBy: userId,
      },
    });
  }

  static async getVenues() {
    return prisma.venue.findMany({
      include: {
        _count: {
          select: { outlets: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getVenueById(id: number) {
    return prisma.venue.findUnique({
      where: { id },
      include: {
        outlets: {
          include: {
            _count: { select: { tills: true } }
          }
        }
      }
    });
  }

  static async updateVenue(id: number, data: z.infer<typeof updateVenueSchema>) {
    // If deactivating, check for active outlets
    if (data.status === 'inactive') {
      const activeOutletsCount = await prisma.outlet.count({
        where: {
          venueId: id,
          status: 'active'
        }
      });

      if (activeOutletsCount > 0) {
        throw new Error('VENUE_HAS_ACTIVE_OUTLETS');
      }
    }

    return prisma.venue.update({
      where: { id },
      data,
    });
  }

  static async deleteVenue(id: number) {
    // Check for any outlets first (even inactive ones often prevent deletion in strict systems, 
    // but the spec says "cannot deactivate if has active outlets", so we'll enforce that in update)
    const outletsCount = await prisma.outlet.count({
      where: { venueId: id }
    });

    if (outletsCount > 0) {
      throw new Error('VENUE_HAS_OUTLETS_CANNOT_DELETE');
    }

    return prisma.venue.delete({
      where: { id }
    });
  }
}
