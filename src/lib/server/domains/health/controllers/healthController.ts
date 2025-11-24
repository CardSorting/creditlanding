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
   * Liveness probe - fast check to verify service is running
   */
  static check = asyncHandler(async (_req: Request, res: Response) => {
    const health = await HealthService.getHealth();
    const statusCode = health.status === 'healthy' ? 200 : 503;
    ApiResponseHelper.success(res, health, 'Health check passed', statusCode);
  });

  /**
   * GET /api/health/ready
   * Readiness probe - detailed check including database connectivity
   */
  static ready = asyncHandler(async (_req: Request, res: Response) => {
    const health = await HealthService.getDetailedHealth();
    const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;
    ApiResponseHelper.success(res, health, 'Readiness check completed', statusCode);
  });
}
