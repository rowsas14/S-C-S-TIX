import { PrismaClient } from '@prisma/client';
import { createTillSchema, updateTillSchema } from './tills.schema';
import { z } from 'zod';

const prisma = new PrismaClient();

export class TillsService {
  /**
   * Open a new session
   */
  static async openSession(userId: number, tillId: number, openingFloat: number) {
    const existing = await prisma.tillSession.findFirst({
      where: { tillId, closedAt: null }
    });
    if (existing) throw new Error('SESSION_ALREADY_OPEN');

    return prisma.tillSession.create({
      data: {
        openingFloat: openingFloat.toString(),
        till: { connect: { id: tillId } },
        openedByUser: { connect: { id: userId } }
      }
    });
  }

  /**
   * Close a session
   */
  static async closeSession(userId: number, sessionId: number, closingCash: number) {
    const session = await prisma.tillSession.findUnique({
      where: { id: sessionId },
      include: { sales: true }
    });
    if (!session || session.closedAt) throw new Error('SESSION_NOT_FOUND_OR_CLOSED');

    const expectedCash = Number(session.openingFloat) + 
      session.sales.reduce((sum, s) => sum + Number(s.total), 0); // Simplified calculation
    const variance = closingCash - expectedCash;

    return prisma.tillSession.update({
      where: { id: sessionId },
      data: {
        closedAt: new Date(),
        closedByUser: { connect: { id: userId } },
        closingCash: closingCash.toString(),
        expectedCash: expectedCash.toString(),
        variance: variance.toString()
      }
    });
  }

  /**
   * Get active session for a till
   */
  static async getActiveSession(tillId: number) {
    return prisma.tillSession.findFirst({
      where: { tillId, closedAt: null },
      include: { 
        openedByUser: { select: { name: true } },
        sales: {
          where: { status: 'active' },
          include: {
            lines: {
              include: {
                product: { select: { id: true, name: true, sku: true } },
                variant: { select: { id: true, variantName: true, sku: true } }
              }
            }
          }
        }
      }
    });
  }

  static async createTill(data: z.infer<typeof createTillSchema>) {
    // Business Rule: Till names must be unique within the same outlet
    const existingTill = await prisma.till.findFirst({
      where: {
        outletId: data.outletId,
        name: data.name,
      }
    });

    if (existingTill) {
      throw new Error('TILL_NAME_DUPLICATE_IN_OUTLET');
    }

    return prisma.till.create({
      data,
    });
  }

  static async getTillsByOutlet(outletId: number) {
    return prisma.till.findMany({
      where: { outletId },
      include: {
        _count: {
          select: { sessions: { where: { closedAt: null } } }
        }
      },
      orderBy: { name: 'asc' }
    });
  }

  static async updateTill(id: number, data: z.infer<typeof updateTillSchema>) {
    return prisma.till.update({
      where: { id },
      data,
    });
  }

  static async deleteTill(id: number) {
    // Cannot delete if it has sessions
    const sessionsCount = await prisma.tillSession.count({
      where: { tillId: id }
    });

    if (sessionsCount > 0) {
      throw new Error('TILL_HAS_HISTORY_CANNOT_DELETE');
    }

    return prisma.till.delete({
      where: { id }
    });
  }
}
