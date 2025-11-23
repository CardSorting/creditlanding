import { Request, Response } from 'express';
import { GeminiService } from '../services/geminiService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { QueueManager } from '../../../shared/utils/queue';
import { JobPriority, JobStatus } from '../../../shared/utils/queue/types';
import { CardDesignJobData } from '../../../shared/utils/queue/jobs/CardDesignJob';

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

  /**
   * POST /api/v1/gemini/generate-image-queue
   * Queue a card design image generation job
   * Returns job ID immediately, client should poll for status
   */
  static generateImageQueue = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { baseImageBase64, overlayImageBase64, prompt } = req.body;
      const userId = req.user?.userId || req.user?.id;

      // Additional validation at controller level
      if (!baseImageBase64) {
        throw new BadRequestError('Base image is required');
      }

      if (!prompt) {
        throw new BadRequestError('Prompt is required');
      }

      logger.debug('Queueing image generation request', {
        hasOverlay: Boolean(overlayImageBase64),
        promptLength: prompt?.length || 0,
        userId,
      });

      const queue = QueueManager.getQueue<CardDesignJobData>('card-design');

      const jobId = await queue.add('card-design', {
        baseImageBase64,
        overlayImageBase64: overlayImageBase64 || null,
        prompt,
        userId,
      }, {
        maxAttempts: 3,
        retryDelay: 10000, // 10 seconds
        priority: JobPriority.NORMAL,
        timeout: 120000, // 2 minutes timeout
        tags: ['card-design', 'image-generation'],
        metadata: {
          userId,
        },
      });

      logger.info('Image generation job queued', {
        jobId,
        userId,
      });

      ApiResponseHelper.success(
        res,
        {
          jobId,
          status: 'pending',
          message: 'Image generation queued',
        },
        'Image generation queued',
        202
      );
    } catch (error: any) {
      logger.error('Failed to queue image generation', {
        error: error.message,
      });
      throw error;
    }
  });

  /**
   * GET /api/v1/gemini/job/:jobId/status
   * Get job status for card design generation
   */
  static getJobStatus = asyncHandler(async (req: Request, res: Response) => {
    const { jobId } = req.params;

    const queue = QueueManager.getQueue<CardDesignJobData>('card-design');
    const job = queue.getJob(jobId);

    if (!job) {
      throw new NotFoundError('Job not found');
    }

    const status = queue.getJobStatus(jobId);
    const result = queue.getJobResult(jobId);

    ApiResponseHelper.success(
      res,
      {
        jobId,
        status,
        progress: job.progress || 0,
        createdAt: job.createdAt.toISOString(),
        startedAt: job.startedAt?.toISOString(),
        completedAt: job.completedAt?.toISOString(),
        error: job.error,
        result: result?.data || (job.metadata?.result || null),
      },
      'Job status retrieved'
    );
  });
}

