import { type Request, type Response } from 'express';

export function notFoundMiddleware(_req: Request, res: Response) {
  return res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    code: 'ROUTE_NOT_FOUND',
  });
}
