import { Request, Response } from 'express';
import { CreatorService } from '../services/creatorService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { NotFoundError } from '../../../shared/errors';
import { asyncHandler } from '../../../shared/middleware/errorHandler';

export class CreatorController {
  /**
   * GET /api/creators
   * Get all creators with pagination and filtering
   */
  static getAll = asyncHandler(async (req: Request, res: Response) => {
    const result = CreatorService.getAll(req.query as any);
    ApiResponseHelper.success(res, result, 'Creators retrieved successfully');
  });

  /**
   * GET /api/creators/top
   * Get top creators
   */
  static getTop = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 4;
    const topCreators = CreatorService.getTop(limit);
    ApiResponseHelper.success(res, { data: topCreators }, 'Top creators retrieved successfully');
  });

  /**
   * GET /api/creators/:username
   * Get creator profile with designs and stats
   */
  static getByUsername = asyncHandler(async (req: Request, res: Response) => {
    const { username } = req.params;
    const creator = CreatorService.getByUsername(username);

    if (!creator) {
      throw new NotFoundError(`Creator with username "${username}" not found`);
    }

    const designs = CreatorService.getCreatorDesigns(username);
    const stats = CreatorService.calculateCreatorStats(username);

    ApiResponseHelper.success(res, {
      data: creator,
      designs,
      stats,
    }, 'Creator profile retrieved successfully');
  });
}

