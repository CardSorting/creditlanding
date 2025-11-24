import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { ApiResponseHelper } from '../utils/response';
import { HealthService } from '../services/healthService';

export class HealthController {
  /**
   * GET /api/health
   * Provide liveness plus lightweight runtime diagnostics.
   */
  static check = asyncHandler(async (req: Request, res: Response) => {
    const deep = req.query.deep === 'true';
    const status = await HealthService.getStatus({ deep });
    ApiResponseHelper.success(res, status, 'Service health verified');
  });
}
