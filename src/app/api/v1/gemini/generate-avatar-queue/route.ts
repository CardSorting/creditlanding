import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { QueueManager } from '../../../../../../../../server/src/shared/utils/queue';
import { JobPriority } from '../../../../../../../../server/src/shared/utils/queue/types';
import { AvatarGenerationJobData } from '../../../../../../../../server/src/shared/utils/queue/jobs/AvatarGenerationJob';
import logger from '../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

const generateAvatarQueueSchema = z.object({
  imageBase64: z
    .string()
    .min(1, 'Image is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Image must be a valid data URL starting with "data:image/"'
    ),
  stylePrompt: z
    .string()
    .min(1, 'Style prompt is required'),
});

/**
 * POST /api/v1/gemini/generate-avatar-queue
 * Queue an avatar generation job
 * Returns job ID immediately, client should poll for status
 * Requires authentication
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  const body = await request.json();
  const validated = validateRequest(body, generateAvatarQueueSchema);
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  logger.debug('Queueing avatar generation request', {
    userId,
    stylePromptLength: validated.stylePrompt?.length || 0,
  });

  const queue = QueueManager.getQueue<AvatarGenerationJobData>('avatar-generation');

  const jobId = await queue.add('avatar-generation', {
    imageBase64: validated.imageBase64,
    stylePrompt: validated.stylePrompt,
    userId,
  }, {
    maxAttempts: 3,
    retryDelay: 10000, // 10 seconds
    priority: JobPriority.NORMAL,
    timeout: 120000, // 2 minutes timeout
    tags: ['avatar-generation', `style-${validated.stylePrompt.substring(0, 20)}`],
    metadata: {
      userId,
      stylePrompt: validated.stylePrompt,
    },
  });

  logger.info('Avatar generation job queued', {
    jobId,
    userId,
  });

  return ApiResponseHelper.success(
    {
      jobId,
      status: 'pending',
      message: 'Avatar generation queued',
    },
    'Avatar generation queued',
    202
  );
});

export const config = apiRouteConfig.dynamic;

