import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { validateRequest } from '@/lib/server/api/validator';
import { geminiImageGenerationSchema } from '@server/domains/gemini/validators';
import { QueueManager } from '@server/shared/utils/queue';
import { JobPriority } from '@server/shared/utils/queue/types';
import { CardDesignJobData } from '@server/shared/utils/queue/jobs/CardDesignJob';
import logger from '@server/shared/utils/logger';

/**
 * POST /api/v1/gemini/generate-image-queue
 * Queue a card design image generation job
 * Returns job ID immediately, client should poll for status
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  
  // Validate request body
  const validated = validateRequest(body, geminiImageGenerationSchema) as {
    baseImageBase64: string;
    overlayImageBase64?: string;
    prompt: string;
  };
  
  // Additional validation
  if (!validated.baseImageBase64) {
    throw new BadRequestError('Base image is required');
  }

  if (!validated.prompt) {
    throw new BadRequestError('Prompt is required');
  }

  // Get user ID from auth (optional for this endpoint)
  const authHeader = request.headers.get('authorization');
  let userId: string | undefined;
  
  if (authHeader) {
    try {
      // Try to extract user ID from token if available
      // This is a simplified version - you may want to use your auth utility
      // For now, we'll leave userId undefined if not authenticated
      // The queue system can handle jobs without userId
      // TODO: Implement token parsing to extract userId
      // const token = authHeader.replace('Bearer ', '');
    } catch (error) {
      // User not authenticated, continue without userId
    }
  }

  logger.debug('Queueing image generation request', {
    hasOverlay: Boolean(validated.overlayImageBase64),
    promptLength: validated.prompt?.length || 0,
    userId,
  });

  const queue = QueueManager.getQueue<CardDesignJobData>('card-design');

  const jobId = await queue.add('card-design', {
    baseImageBase64: validated.baseImageBase64,
    overlayImageBase64: validated.overlayImageBase64 || null,
    prompt: validated.prompt,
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

  return ApiResponseHelper.success(
    {
      jobId,
      status: 'pending',
      message: 'Image generation queued',
    },
    'Image generation queued',
    202
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

