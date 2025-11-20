import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { ApiResponseHelper } from '../utils/response';
import logger from '../utils/logger';
import { HealthService } from '../services/healthService';

export class AdminController {
  /**
   * GET /api/admin/health
   * Deep diagnostics for administrators (includes DB health and masked keys).
   */
  static health = asyncHandler(async (req: Request, res: Response) => {
    const deep = req.query.deep !== 'false'; // default true for admin view
    const status = await HealthService.getStatus({ deep });
    ApiResponseHelper.success(res, status, 'Admin diagnostics');
  });

  /**
   * GET /api/admin/log-level
   * Return current log level for observability awareness.
   */
  static getLogLevel = asyncHandler(async (_req: Request, res: Response) => {
    const level = logger.level;
    ApiResponseHelper.success(res, { level }, 'Current log level');
  });
}
