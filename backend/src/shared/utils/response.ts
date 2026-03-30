import { Response } from 'express';

export const success = <T>(res: Response, data: T, status = 200) => {
  return res.status(status).json({ success: true, data });
};

export const error = (res: Response, message: string, code: string, status = 400, details?: any) => {
  return res.status(status).json({ success: false, error: { code, message, details } });
};
