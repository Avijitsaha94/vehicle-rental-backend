import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { sendError } from '../utils/response.util';

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // Multer file-size / file-type errors etc. surface as plain Error
  if (err instanceof Error) {
    console.error('Unhandled error:', err);
    sendError(res, 'Internal server error', 500);
    return;
  }

  console.error('Unknown error:', err);
  sendError(res, 'Internal server error', 500);
}
