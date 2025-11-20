import { Request, Response } from 'express';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import logger from '../../../shared/utils/logger';
import { config } from '../../../infrastructure/config';

/**
 * Admin controller for administrative operations
 */
export class AdminController {
  /**
   * GET /api/admin/health
   * Admin health diagnostics
   */
  static health = asyncHandler(async (_req: Request, res: Response) => {
    ApiResponseHelper.success(res, {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      version: config.api.version,
    });
  });

  /**
   * GET /api/admin/log-level
   * Get current log level
   */
  static getLogLevel = asyncHandler(async (_req: Request, res: Response) => {
    ApiResponseHelper.success(res, {
      level: config.logging.level,
      format: config.logging.format,
    });
  });
}
