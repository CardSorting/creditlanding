import { Request, Response } from 'express';
import { AvatarService } from '../services/avatarService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, UnauthorizedError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { prisma } from '../../../infrastructure/database/prisma';
import { QueueManager } from '../../../shared/utils/queue';
import { JobPriority } from '../../../shared/utils/queue/types';
import { AvatarGenerationJobData } from '../../../shared/utils/queue/jobs/AvatarGenerationJob';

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

      // Extract userId from authenticated user (required)
      // Note: requireAuthMiddleware ensures req.user exists, but we validate userId as defensive programming
      if (!req.user) {
        throw new UnauthorizedError('User authentication required');
      }
      const userId = req.user.userId || req.user.id;
      
      if (!userId) {
        throw new UnauthorizedError('User ID not found in authentication token');
      }

      logger.debug('Processing avatar generation request', {
        userId,
        stylePromptLength: stylePrompt?.length || 0,
      });

      const imageUrl = await AvatarService.generateAvatar(
        imageBase64,
        stylePrompt,
        userId
      );

      const duration = Date.now() - startTime;

      logger.info('Avatar generation completed successfully', {
        userId,
        duration: `${duration}ms`,
      });

      // Fetch the created avatar to get its ID for metadata info
      const avatarRecord = await prisma.avatarForgeRequest.findFirst({
        where: {
          userId,
          stylePrompt,
          status: 'completed',
          outputImageUrl: imageUrl,
        },
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
        },
      });

      const baseUrl = `${req.protocol}://${req.get('host')}`;

      ApiResponseHelper.success(
        res,
        {
          imageUrl,
          avatarId: avatarRecord?.id,
          metadata: {
            generatedAt: new Date().toISOString(),
            processingTimeMs: duration,
            style: stylePrompt.substring(0, 50),
            nftMetadataAvailable: true, // NFT metadata is automatically available for all avatars
            nftMetadataUrl: avatarRecord?.id 
              ? `${baseUrl}/api/v1/gemini/metadata/${avatarRecord.id}`
              : undefined,
            nftMetadataFormats: ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'],
          },
        },
        'Avatar generated successfully with NFT metadata'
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

      // Extract userId from authenticated user (required)
      // Note: requireAuthMiddleware ensures req.user exists, but we validate userId as defensive programming
      if (!req.user) {
        throw new UnauthorizedError('User authentication required');
      }
      const userId = req.user.userId || req.user.id;
      
      if (!userId) {
        throw new UnauthorizedError('User ID not found in authentication token');
      }

      logger.debug('Processing avatar batch generation request', {
        userId,
        styleCount: stylePrompts.length,
      });

      const results = await AvatarService.generateAvatarBatch(
        imageBase64,
        stylePrompts,
        userId
      );

      const duration = Date.now() - startTime;
      const successCount = results.filter(r => r.status === 'success').length;

      logger.info('Avatar batch generation completed', {
        userId,
        duration: `${duration}ms`,
        total: stylePrompts.length,
        successful: successCount,
        failed: stylePrompts.length - successCount,
      });

      // Fetch avatar IDs for successful generations to include NFT metadata info
      const avatarIds = await prisma.avatarForgeRequest.findMany({
        where: {
          userId,
          status: 'completed',
          outputImageUrl: { in: results.filter(r => r.status === 'success').map(r => r.imageUrl) },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: successCount,
        select: {
          id: true,
          outputImageUrl: true,
        },
      });

      const baseUrl = `${req.protocol}://${req.get('host')}`;

      // Enhance results with avatar IDs and NFT metadata URLs
      const enhancedResults = results.map(result => {
        if (result.status === 'success') {
          const avatarRecord = avatarIds.find(a => a.outputImageUrl === result.imageUrl);
          return {
            ...result,
            avatarId: avatarRecord?.id,
            nftMetadataUrl: avatarRecord?.id 
              ? `${baseUrl}/api/v1/gemini/metadata/${avatarRecord.id}`
              : undefined,
          };
        }
        return result;
      });

      ApiResponseHelper.success(
        res,
        {
          results: enhancedResults,
          metadata: {
            generatedAt: new Date().toISOString(),
            processingTimeMs: duration,
            totalStyles: stylePrompts.length,
            successfulGenerations: successCount,
            failedGenerations: stylePrompts.length - successCount,
            nftMetadataAvailable: true, // All successful avatars have NFT metadata
            nftMetadataFormats: ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'],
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

  /**
   * GET /api/v1/gemini/my-avatars
   * Get current user's avatar generation history
   */
  static getMyAvatars = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('User authentication required');
    }
    const userId = req.user.userId || req.user.id;
    
    if (!userId) {
      throw new UnauthorizedError('User ID not found in authentication token');
    }

    const status = req.query.status as 'pending' | 'processing' | 'completed' | 'failed' | 'all' | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

    if (status && !['pending', 'processing', 'completed', 'failed', 'all'].includes(status)) {
      throw new BadRequestError('Invalid status filter');
    }

    const result = await AvatarService.getUserAvatars(userId, {
      status: status || 'all',
      limit,
      offset,
    });

    ApiResponseHelper.success(res, result, 'User avatars retrieved successfully');
  });

  /**
   * POST /api/v1/gemini/generate-avatar-queue
   * Queue an avatar generation job
   * Returns job ID immediately, client should poll for status
   */
  static generateAvatarQueue = asyncHandler(async (req: Request, res: Response) => {
    try {
      const { imageBase64, stylePrompt } = req.body;

      // Validate required fields
      if (!imageBase64) {
        throw new BadRequestError('Image is required');
      }

      if (!stylePrompt) {
        throw new BadRequestError('Style prompt is required');
      }

      // Extract userId from authenticated user (required)
      if (!req.user) {
        throw new UnauthorizedError('User authentication required');
      }
      const userId = req.user.userId || req.user.id;
      
      if (!userId) {
        throw new UnauthorizedError('User ID not found in authentication token');
      }

      logger.debug('Queueing avatar generation request', {
        userId,
        stylePromptLength: stylePrompt?.length || 0,
      });

      const queue = QueueManager.getQueue<AvatarGenerationJobData>('avatar-generation');

      const jobId = await queue.add('avatar-generation', {
        imageBase64,
        stylePrompt,
        userId,
      }, {
        maxAttempts: 3,
        retryDelay: 10000, // 10 seconds
        priority: JobPriority.NORMAL,
        timeout: 120000, // 2 minutes timeout
        tags: ['avatar-generation', `style-${stylePrompt.substring(0, 20)}`],
        metadata: {
          userId,
          stylePrompt,
        },
      });

      logger.info('Avatar generation job queued', {
        jobId,
        userId,
      });

      ApiResponseHelper.success(
        res,
        {
          jobId,
          status: 'pending',
          message: 'Avatar generation queued',
        },
        'Avatar generation queued',
        202
      );
    } catch (error: any) {
      logger.error('Failed to queue avatar generation', {
        error: error.message,
      });
      throw error;
    }
  });

  /**
   * GET /api/v1/gemini/avatar-job/:jobId/status
   * Get job status for avatar generation
   * Includes retry logic to handle edge cases where result might not be immediately available
   */
  static getAvatarJobStatus = asyncHandler(async (req: Request, res: Response) => {
    const { jobId } = req.params;
    const maxRetries = 3; // Max retries if result not immediately available
    let retryCount = 0;

    const queue = QueueManager.getQueue<AvatarGenerationJobData>('avatar-generation');
    
    // Helper function to get status with retry logic
    const getStatusWithRetry = async (): Promise<{
      job: any;
      status: string;
      jobResult: any;
      result: { imageUrl?: string; avatarId?: string } | null;
    }> => {
      const job = queue.getJob(jobId);

      if (!job) {
        throw new NotFoundError('Job not found');
      }

      const status = queue.getJobStatus(jobId);
      let jobResult = queue.getJobResult(jobId);

      // Extract result - prioritize job result data, fallback to metadata
      let result: { imageUrl?: string; avatarId?: string } | null = null;
      
      if (jobResult?.data) {
        // Result from completed job (stored in jobResults) - primary source
        result = jobResult.data;
      } else if (job.metadata?.result) {
        // Fallback to metadata if jobResults lookup failed
        result = job.metadata.result;
      }

      // If job is completed but result not found, retry with small delay
      // This handles rare race conditions where status changes before result is visible
      if (status === 'completed' && !result && retryCount < maxRetries) {
        retryCount++;
        logger.debug('Completed job result not immediately available, retrying...', {
          jobId,
          retryCount,
          maxRetries,
        });
        
        // Wait a short time for result to become available
        await new Promise(resolve => setTimeout(resolve, 100 * retryCount)); // Exponential backoff: 100ms, 200ms, 300ms
        
        // Retry getting the result
        jobResult = queue.getJobResult(jobId);
        if (jobResult?.data) {
          result = jobResult.data;
          logger.debug('Result retrieved on retry', {
            jobId,
            retryCount,
            hasImageUrl: Boolean(result?.imageUrl),
          });
        }
      }

      return { job, status, jobResult, result };
    };

    const { job, status, jobResult, result } = await getStatusWithRetry();

    // Validate result structure if job is completed
    if (status === 'completed') {
      if (!result) {
        logger.error('Completed job has no result data after retries', {
          jobId,
          retryCount,
          hasJobResult: Boolean(jobResult),
          hasMetadata: Boolean(job.metadata?.result),
        });
      } else {
        // Ensure imageUrl is present and valid
        if (!result.imageUrl || typeof result.imageUrl !== 'string' || result.imageUrl.trim().length === 0) {
          logger.warn('Job marked as completed but result missing valid imageUrl', {
            jobId,
            result: {
              hasImageUrl: Boolean(result.imageUrl),
              imageUrlType: typeof result.imageUrl,
              hasAvatarId: Boolean(result.avatarId),
            },
          });
        } else {
          // Result is valid - log success for debugging
          logger.debug('Valid result retrieved for completed job', {
            jobId,
            hasImageUrl: true,
            hasAvatarId: Boolean(result.avatarId),
            imageUrlLength: result.imageUrl.length,
            retryCount,
          });
        }
      }
    }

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
        result,
      },
      'Job status retrieved'
    );
  });
}

