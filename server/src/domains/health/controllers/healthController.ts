import { Request, Response } from 'express';
import { HealthService } from '../services/healthService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';

/**
 * Health check controller
 */
export class HealthController {
  /**
   * GET /api/health
   * Health check endpoint
   */
  static check = asyncHandler(async (_req: Request, res: Response) => {
    const health = await HealthService.getHealth();
    ApiResponseHelper.success(res, health, 'Health check passed');
  });
}
