import { PrismaClient } from '@prisma/client';
import { createTillSchema, updateTillSchema } from './tills.schema';
import { z } from 'zod';

const prisma = new PrismaClient();

export class TillsService {
  /**
   * Open a new session
   */
  static async openSession(userId: number, tillId: number, openingFloat: number, openingNote?: string) {
    // 1. Business Rule: Only one open session per till
    const tillExisting = await prisma.tillSession.findFirst({
      where: { tillId, closedAt: null }
    });
    if (tillExisting) throw new Error('SESSION_ALREADY_OPEN_ON_TILL');

    // 2. Business Rule: Cashier can only have one open session at a time
    const userExisting = await prisma.tillSession.findFirst({
      where: { openedBy: userId, closedAt: null }
    });
    if (userExisting) throw new Error('USER_ALREADY_HAS_OPEN_SESSION');

    // 3. Create session and initial float movement
    return prisma.tillSession.create({
      data: {
        openingFloat: openingFloat.toString(),
        tillId: tillId,
        openedBy: userId,
        cashMovements: {
          create: {
            type: 'float',
            amount: openingFloat.toString(),
            reason: openingNote || 'Opening float',
            createdBy: userId
          }
        }
      }
    });
  }

  /**
   * Close a session
   */
  static async closeSession(userId: number, sessionId: number, closingCash: number) {
    const session = await prisma.tillSession.findUnique({
      where: { id: sessionId },
      include: { 
        cashMovements: true,
        sales: {
          include: { payments: true }
        }
      }
    });
    if (!session || session.closedAt) throw new Error('SESSION_NOT_FOUND_OR_CLOSED');

    // Calculate Total Cash Sales (only completed sales)
    const completedSales = session.sales.filter(s => s.status !== 'active' && s.status !== 'suspended' && s.status !== 'voided');
    let totalCashSales = 0;
    completedSales.forEach(sale => {
      sale.payments.forEach(p => {
        if (p.method === 'cash') {
          totalCashSales += Number(p.amount);
        }
      });
    });

    let totalLifts = 0;
    let totalDrops = 0;

    session.cashMovements.forEach(m => {
      if (m.type === 'lift') totalLifts += Number(m.amount);
      if (m.type === 'drop') totalDrops += Number(m.amount);
    });

    // Expected Cash = Float + Total Cash Sales - Total Lifts + Total Drops
    const expectedCash = Number(session.openingFloat) + totalCashSales - totalLifts + totalDrops;
    const variance = closingCash - expectedCash;

    return prisma.tillSession.update({
      where: { id: sessionId },
      data: {
        closedAt: new Date(),
        closedBy: userId,
        closingCash: closingCash.toString(),
        expectedCash: expectedCash.toString(),
        variance: variance.toString()
      }
    });
  }

  /**
   * Record Cash Movement (Lift or Drop)
   */
  static async recordCashMovement(userId: number, sessionId: number, type: 'lift' | 'drop', amount: number, reason: string) {
    const session = await prisma.tillSession.findUnique({ where: { id: sessionId } });
    if (!session || session.closedAt) throw new Error('SESSION_NOT_FOUND_OR_CLOSED');

    return prisma.cashMovement.create({
      data: {
        tillSessionId: sessionId,
        type,
        amount: amount.toString(),
        reason,
        createdBy: userId
      }
    });
  }

  /**
   * Get all till sessions
   */
  static async getSessions(filters: { tillId?: number; status?: 'open' | 'closed'; from?: Date; to?: Date }) {
    const where: any = {};
    if (filters.tillId) where.tillId = filters.tillId;
    if (filters.status === 'open') where.closedAt = null;
    if (filters.status === 'closed') where.closedAt = { not: null };
    if (filters.from || filters.to) {
      where.openedAt = {};
      if (filters.from) where.openedAt.gte = filters.from;
      if (filters.to) where.openedAt.lte = filters.to;
    }

    return prisma.tillSession.findMany({
      where,
      include: {
        till: { select: { name: true, outlet: { select: { name: true } } } },
        openedByUser: { select: { name: true } },
        closedByUser: { select: { name: true } }
      },
      orderBy: { openedAt: 'desc' }
    });
  }

  /**
   * Get session details with movements and sales
   */
  static async getSessionDetails(sessionId: number) {
    return prisma.tillSession.findUnique({
      where: { id: sessionId },
      include: {
        till: { select: { name: true, outlet: { select: { name: true } } } },
        openedByUser: { select: { name: true } },
        closedByUser: { select: { name: true } },
        cashMovements: { 
          include: { createdByUser: { select: { name: true } } },
          orderBy: { createdAt: 'desc' } 
        },
        sales: { 
          include: { payments: true },
          orderBy: { createdAt: 'desc' }
        }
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
        cashMovements: { 
          include: { createdByUser: { select: { name: true } } },
          orderBy: { createdAt: 'desc' } 
        },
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
