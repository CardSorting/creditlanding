import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../../shared/errors';
import { ApiResponseHelper } from '../../../shared/utils/response';
import logger from '../../../shared/utils/logger';
import { config } from '../../../infrastructure/config';

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log error
  if (err instanceof AppError && err.isOperational) {
    logger.warn('Operational error:', {
      message: err.message,
      statusCode: err.statusCode,
      code: err.code,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.error('Unexpected error:', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  }

  // Handle known errors
  if (err instanceof AppError) {
    const details = err instanceof Error && 'details' in err 
      ? (err as any).details 
      : undefined;
    
    ApiResponseHelper.error(
      res,
      err.code || 'APP_ERROR',
      err.message,
      err.statusCode,
      details
    );
    return;
  }

  // Handle unknown errors
  const message = config.nodeEnv === 'development' 
    ? err.message 
    : 'An unexpected error occurred';

  ApiResponseHelper.error(
    res,
    'INTERNAL_SERVER_ERROR',
    message,
    500
  );
};

/**
 * Async error wrapper to catch errors in async route handlers
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
