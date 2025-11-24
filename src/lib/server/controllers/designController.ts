import { Request, Response } from 'express';
import { DesignService } from '../services/designService';
import { ApiResponseHelper } from '../utils/response';
import { NotFoundError } from '../utils/errors';
import { asyncHandler } from '../middleware/errorHandler';

export class DesignController {
  /**
   * GET /api/designs
   * Get all designs with pagination and filtering
   */
  static getAll = asyncHandler(async (req: Request, res: Response) => {
    const result = DesignService.getAll(req.query as any);
    ApiResponseHelper.success(res, result, 'Designs retrieved successfully');
  });

  /**
   * GET /api/designs/:id
   * Get design by ID with related designs
   */
  static getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const design = DesignService.getById(id);

    if (!design) {
      throw new NotFoundError(`Design with ID "${id}" not found`);
    }

    const related = DesignService.getRelated(design);
    ApiResponseHelper.success(res, {
      data: design,
      related,
    }, 'Design retrieved successfully');
  });

  /**
   * GET /api/designs/stats
   * Get gallery statistics
   */
  static getStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = DesignService.getStats();
    ApiResponseHelper.success(res, stats, 'Design statistics retrieved successfully');
  });
}

