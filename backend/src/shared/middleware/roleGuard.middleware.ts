import { Response, NextFunction } from 'express';
import { error } from '@/shared/utils/response';

export const roleGuard = (allowedRoles: string[]) => {
  return (req: any, res: Response, next: NextFunction) => {
    if (!req.user) {
      return error(res, 'Unauthorized', 'UNAUTHORIZED', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return error(res, 'Forbidden: You do not have permission', 'FORBIDDEN', 403);
    }

    next();
  };
};
