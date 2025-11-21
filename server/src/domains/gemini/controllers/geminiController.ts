import { Request, Response } from 'express';
import { GeminiService } from '../services/geminiService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export class GeminiController {
  /**
   * POST /api/gemini/generate-image
   * Generate an edited image using Gemini API
   * 
   * This endpoint:
   * - Validates request body size (10MB limit)
   * - Validates image formats and sizes
   * - Sanitizes prompts
   * - Enforces rate limiting (10 requests per 15 minutes)
   * - Handles timeouts (60 seconds)
   * - Returns generated image as data URL
   */
  static generateImage = asyncHandler(async (req: Request, res: Response) => {
    const startTime = Date.now();
    
    try {
      const { baseImageBase64, overlayImageBase64, prompt } = req.body;

      // Additional validation at controller level
      if (!baseImageBase64) {
        throw new BadRequestError('Base image is required');
      }

      if (!prompt) {
        throw new BadRequestError('Prompt is required');
      }

      logger.debug('Processing image generation request', {
        hasOverlay: Boolean(overlayImageBase64),
        promptLength: prompt?.length || 0,
      });

      const imageDataUrl = await GeminiService.generateEditedImage({
        baseImageBase64,
        overlayImageBase64: overlayImageBase64 || null,
        prompt,
      });

      const duration = Date.now() - startTime;

      logger.info('Image generation completed successfully', {
        duration: `${duration}ms`,
      });

      ApiResponseHelper.success(
        res,
        {
          imageDataUrl,
          metadata: {
            generatedAt: new Date().toISOString(),
            processingTimeMs: duration,
          },
        },
        'Image generated successfully'
      );
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Image generation failed', {
        error: error.message,
        duration: `${duration}ms`,
      });

      // Re-throw to let error handler process it
      throw error;
    }
  });
}

