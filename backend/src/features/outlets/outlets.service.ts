import { PrismaClient } from '@prisma/client';
import { createOutletSchema, updateOutletSchema } from './outlets.schema';
import { z } from 'zod';

const prisma = new PrismaClient();

export class OutletsService {
  static async createOutlet(data: z.infer<typeof createOutletSchema>) {
    return prisma.outlet.create({
      data,
    });
  }

  static async getOutlets(venueId?: number) {
    return prisma.outlet.findMany({
      where: venueId ? { venueId } : {},
      include: {
        venue: { select: { name: true } },
        _count: { select: { tills: true } }
      },
      orderBy: { name: 'asc' }
    });
  }

  static async getOutletById(id: number) {
    return prisma.outlet.findUnique({
      where: { id },
      include: {
        venue: true,
        tills: true,
        inventory: {
            take: 5, // Just a snapshot
        }
      }
    });
  }

  static async updateOutlet(id: number, data: z.infer<typeof updateOutletSchema>) {
    // If deactivating, check for open till sessions
    if (data.status === 'inactive') {
      const openSessionsCount = await prisma.tillSession.count({
        where: {
          till: { outletId: id },
          closedAt: null,
        }
      });

      if (openSessionsCount > 0) {
        throw new Error('OUTLET_HAS_OPEN_TILL_SESSIONS');
      }
    }

    return prisma.outlet.update({
      where: { id },
      data,
    });
  }

  static async deleteOutlet(id: number) {
    // Check for any tills or sales first
    const tillsCount = await prisma.till.count({
      where: { outletId: id }
    });

    if (tillsCount > 0) {
      throw new Error('OUTLET_HAS_TILLS_CANNOT_DELETE');
    }

    return prisma.outlet.delete({
      where: { id }
    });
  }
}
