/**
 * Attribution Controller
 * Handles HTTP requests for creator attribution
 */

import { Request, Response } from 'express';
import { AttributionService, AttributionData } from '../services/attributionService';
import { ContentCredentialsService } from '../services/contentCredentialsService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, UnauthorizedError } from '../../../shared/errors';
import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';

/**
 * Attribution controller
 */
export class AttributionController {
  /**
   * GET /api/v1/gemini/avatars/:id/attribution
   * Get comprehensive attribution information
   */
  static getAttribution = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const result = await AttributionService.getAttribution(id);
    
    if (!result) {
      return ApiResponseHelper.error(res, 'Avatar not found', 404);
    }
    
    ApiResponseHelper.success(res, result, 'Attribution retrieved');
  });

  /**
   * GET /api/v1/gemini/avatars/:id/original-creator
   * Get original creator information (simplified)
   */
  static getOriginalCreator = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const result = await AttributionService.getOriginalCreator(id);
    
    if (!result) {
      return ApiResponseHelper.error(res, 'Avatar not found', 404);
    }
    
    ApiResponseHelper.success(res, result, 'Original creator retrieved');
  });

  /**
   * POST /api/v1/gemini/avatars/:id/attribution
   * Set attribution (requires ownership)
   */
  static setAttribution = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const attribution: AttributionData = req.body;
    
    // Validate required fields
    if (!attribution.originalCreatorId) {
      throw new BadRequestError('originalCreatorId is required');
    }
    
    if (!attribution.attributionType) {
      throw new BadRequestError('attributionType is required');
    }
    
    // Verify ownership
    if (!req.user) {
      throw new UnauthorizedError('User authentication required');
    }
    const userId = req.user.userId || req.user.id;
    
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id },
      select: { userId: true },
    });
    
    if (!avatar) {
      return ApiResponseHelper.error(res, 'Avatar not found', 404);
    }
    
    if (avatar.userId !== userId) {
      return ApiResponseHelper.error(res, 'Unauthorized - you can only set attribution for your own avatars', 403);
    }
    
    await AttributionService.setAttribution(id, attribution);
    
    logger.info('Attribution set by user', {
      avatarId: id,
      userId,
      originalCreatorId: attribution.originalCreatorId,
    });
    
    ApiResponseHelper.success(res, {}, 'Attribution set successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/:id/content-credentials
   * Get C2PA Content Credentials
   */
  static getContentCredentials = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const result = await ContentCredentialsService.verifyContentCredentials(id);
    
    if (!result.valid) {
      return ApiResponseHelper.error(
        res,
        result.errors?.join(', ') || 'Invalid content credentials',
        400
      );
    }
    
    ApiResponseHelper.success(res, result.credential, 'Content credentials retrieved');
  });
}

