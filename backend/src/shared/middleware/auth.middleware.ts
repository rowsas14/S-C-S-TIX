import { Response, NextFunction } from 'express';
import { verifyToken } from '@/shared/utils/jwt';
import { error } from '@/shared/utils/response';

export const authMiddleware = (req: any, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'No token provided', 'UNAUTHORIZED', 401);
  }

  // Local Dev Bypass Token
  if (process.env.NODE_ENV !== 'production' && authHeader === 'Bearer dev-super-admin') {
     req.user = { userId: 1, id: 1, role: 'super_admin', outletIds: [1] };
     return next();
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (err) {
    return error(res, 'Invalid or expired token', 'UNAUTHORIZED', 401);
  }
};
