import { prisma } from '@/shared/prisma/client';
import { hashPassword } from '@/shared/utils/hash';
import { createUserSchema, updateUserSchema, assignOutletSchema } from './users.schema';
import { z } from 'zod';

export class UsersService {
  static async createUser(data: z.infer<typeof createUserSchema>, assignedBy?: number) {
    const hashedPassword = await hashPassword(data.password);
    
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: hashedPassword,
        roleId: data.roleId,
        phone: data.phone,
        status: 'active',
        outlets: data.outletId ? {
          create: {
            outletId: data.outletId,
            assignedBy: assignedBy || 0, // Fallback if no admin ID (safety)
          }
        } : undefined
      },
      include: {
        role: true,
        outlets: { include: { outlet: true } }
      }
    });
  }

  static async getUsers(filters: { roleId?: number; outletId?: number; status?: string }) {
    return prisma.user.findMany({
      where: {
        roleId: filters.roleId,
        status: filters.status,
        outlets: filters.outletId ? { some: { outletId: filters.outletId } } : undefined,
      },
      include: {
        role: { select: { name: true } },
        outlets: { include: { outlet: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getUser(id: number) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        role: true,
        outlets: { include: { outlet: true } },
      },
    });
  }

  static async updateUser(id: number, data: z.infer<typeof updateUserSchema>) {
    // If attempting to deactivate, check for open till sessions
    if (data.status === 'inactive') {
      const openSession = await prisma.tillSession.findFirst({
        where: {
          openedBy: id,
          closedAt: null,
        },
      });

      if (openSession) {
        throw new Error('USER_HAS_OPEN_SESSION');
      }
    }

    return prisma.user.update({
      where: { id },
      data,
    });
  }

  static async assignOutlet(data: z.infer<typeof assignOutletSchema>, assignedBy: number) {
     return prisma.userOutlet.upsert({
         where: {
             userId_outletId: {
                 userId: data.userId,
                 outletId: data.outletId
             }
         },
         update: { assignedBy },
         create: {
             userId: data.userId,
             outletId: data.outletId,
             assignedBy
         }
     });
  }

  static async removeOutlet(userId: number, outletId: number) {
      return prisma.userOutlet.delete({
          where: {
              userId_outletId: {
                  userId,
                  outletId
              }
          }
      });
  }

  static async deleteUser(id: number) {
    // Check for historical data (Sales, TillSessions)
    const hasHistory = await prisma.$transaction([
      prisma.sale.findFirst({ where: { cashierId: id } }),
      prisma.tillSession.findFirst({ where: { OR: [{ openedBy: id }, { closedBy: id }] } })
    ]);

    if (hasHistory.some(h => h !== null)) {
      throw new Error('USER_HAS_HISTORICAL_DATA');
    }

    // Safe to delete - clear associations first
    await prisma.userOutlet.deleteMany({ where: { userId: id } });
    
    return prisma.user.delete({
      where: { id }
    });
  }

  static async getRoles() {
    return prisma.role.findMany();
  }
}
