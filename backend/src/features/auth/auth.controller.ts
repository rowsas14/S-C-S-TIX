import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { loginSchema } from './auth.schema';
import { success, error } from '@/shared/utils/response';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const result = loginSchema.safeParse(req.body);
      if (!result.success) {
        return error(res, 'Invalid input', 'BAD_REQUEST', 400);
      }

      const response = await AuthService.login(result.data);
      if (!response) {
        return error(res, 'Invalid credentials or account inactive', 'UNAUTHORIZED', 401);
      }

      return success(res, response);
    } catch (err: any) {
      if (err.message === 'ACCOUNT_LOCKED') {
        return error(res, 'Account is locked for 15 minutes due to too many failed attempts', 'FORBIDDEN', 403);
      }
      console.error('Login error:', err);
      return error(res, 'Internal server error', 'SERVER_ERROR', 500);
    }
  }

  static async me(req: any, res: Response) {
     try {
        const user = await AuthService.me(req.user.userId);
        if (!user) {
            return error(res, 'User not found', 'NOT_FOUND', 404);
        }
        return success(res, user);
     } catch (err) {
        return error(res, 'Internal server error', 'SERVER_ERROR', 500);
     }
  }

  static async logout(req: Request, res: Response) {
     return success(res, { message: 'Logged out successfully' });
  }

  static async refresh(req: any, res: Response) {
     try {
        const token = await AuthService.refresh(req.user.userId);
        if (!token) {
            return error(res, 'Token refresh failed', 'UNAUTHORIZED', 401);
        }
        return success(res, { token });
     } catch (err) {
        return error(res, 'Internal server error', 'SERVER_ERROR', 500);
     }
  }
}
