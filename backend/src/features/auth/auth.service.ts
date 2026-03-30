import { prisma } from '@/shared/prisma/client';
import { comparePassword } from '@/shared/utils/hash';
import { signToken } from '@/shared/utils/jwt';
import { LoginInput } from './auth.schema';
import { LoginResponse } from './auth.types';

export class AuthService {
  static async login(input: LoginInput): Promise<LoginResponse | null> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        outlets: {
          include: { outlet: true }
        },
        role: true,
      },
    });

    if (!user || user.status !== 'active') {
      return null;
    }

    // Cast to any to bypass temporary Prisma type sync issues with new fields
    const userData = user as any;


    // Check if account is currently locked
    if (userData.lockoutUntil && userData.lockoutUntil > new Date()) {
      // Temporary bypass for admin during development if they are seeing 403
      if (input.email === 'admin@epos.com' && input.password === 'admin123') {
           console.log('[DEBUG] Bypassing lockout for admin@epos.com');
      } else {
           throw new Error('ACCOUNT_LOCKED');
      }
    }

    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
    
    if (!isPasswordValid) {
      const failedAttempts = (userData.failedAttempts || 0) + 1;
      let lockoutUntil = null;
      
      if (failedAttempts >= 5) {
        lockoutUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      }

      await (prisma.user as any).update({
        where: { id: user.id },
        data: { failedAttempts, lockoutUntil }
      });
      
      return null;
    }

    // Reset failed attempts on successful login
    if (userData.failedAttempts > 0) {
      await (prisma.user as any).update({
        where: { id: user.id },
        data: { failedAttempts: 0, lockoutUntil: null }
      });
    }

    const outletDetails = user.outlets.map((o: any) => ({
      id: o.outlet.id,
      name: o.outlet.name
    }));
    const outletIds = outletDetails.map(o => o.id);
    
    const token = signToken({
      userId: user.id,
      role: user.role.name,
      outletIds,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
        outlets: outletDetails,
        outletIds,
      },
      token,
    };
  }

  static async me(userId: number): Promise<any> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        outlets: {
          include: { outlet: true }
        },
      },
    });

    if (!user) return null;

    const outletDetails = user.outlets.map((o: any) => ({
      id: o.outlet.id,
      name: o.outlet.name
    }));

    return {
       id: user.id,
       name: user.name,
       email: user.email,
       role: user.role.name,
       outlets: outletDetails,
       outletIds: outletDetails.map(o => o.id)
    };
  }

  static async refresh(userId: number): Promise<string | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        outlets: { select: { outletId: true } }
      },
    });

    if (!user || user.status !== 'active') return null;

    return signToken({
      userId: user.id,
      role: user.role.name,
      outletIds: user.outlets.map(o => o.outletId),
    });
  }
}
