import { Request, Response } from 'express';
import { AvatarService } from '../services/avatarService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

/**
 * Avatar generation controller
 * Handles HTTP requests for avatar generation
 */
export class AvatarController {
  /**
   * POST /api/v1/gemini/generate-avatar
   * Generate a single avatar with a specific style
   */
  static generateAvatar = asyncHandler(async (req: Request, res: Response) => {
    const startTime = Date.now();
    
    try {
      const { imageBase64, stylePrompt } = req.body;

      // Validate required fields
      if (!imageBase64) {
        throw new BadRequestError('Image is required');
      }

      if (!stylePrompt) {
        throw new BadRequestError('Style prompt is required');
      }

      logger.debug('Processing avatar generation request', {
        stylePromptLength: stylePrompt?.length || 0,
      });

      const imageDataUrl = await AvatarService.generateAvatar(
        imageBase64,
        stylePrompt
      );

      const duration = Date.now() - startTime;

      logger.info('Avatar generation completed successfully', {
        duration: `${duration}ms`,
      });

      ApiResponseHelper.success(
        res,
        {
          imageUrl: imageDataUrl,
          metadata: {
            generatedAt: new Date().toISOString(),
            processingTimeMs: duration,
            style: stylePrompt.substring(0, 50),
          },
        },
        'Avatar generated successfully'
      );
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Avatar generation failed', {
        error: error.message,
        duration: `${duration}ms`,
      });

      throw error;
    }
  });

  /**
   * POST /api/v1/gemini/generate-avatar-batch
   * Generate multiple avatars with different styles in one request
   */
  static generateAvatarBatch = asyncHandler(async (req: Request, res: Response) => {
    const startTime = Date.now();
    
    try {
      const { imageBase64, stylePrompts } = req.body;

      // Validate required fields
      if (!imageBase64) {
        throw new BadRequestError('Image is required');
      }

      if (!stylePrompts || !Array.isArray(stylePrompts)) {
        throw new BadRequestError('Style prompts must be an array');
      }

      if (stylePrompts.length === 0) {
        throw new BadRequestError('At least one style prompt is required');
      }

      if (stylePrompts.length > 10) {
        throw new BadRequestError('Maximum 10 styles can be processed at once');
      }

      logger.debug('Processing avatar batch generation request', {
        styleCount: stylePrompts.length,
      });

      const results = await AvatarService.generateAvatarBatch(
        imageBase64,
        stylePrompts
      );

      const duration = Date.now() - startTime;
      const successCount = results.filter(r => r.status === 'success').length;

      logger.info('Avatar batch generation completed', {
        duration: `${duration}ms`,
        total: stylePrompts.length,
        successful: successCount,
        failed: stylePrompts.length - successCount,
      });

      ApiResponseHelper.success(
        res,
        {
          results,
          metadata: {
            generatedAt: new Date().toISOString(),
            processingTimeMs: duration,
            totalStyles: stylePrompts.length,
            successfulGenerations: successCount,
            failedGenerations: stylePrompts.length - successCount,
          },
        },
        `Avatar batch generation completed: ${successCount}/${stylePrompts.length} successful`
      );
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Avatar batch generation failed', {
        error: error.message,
        duration: `${duration}ms`,
      });

      throw error;
    }
  });
}

