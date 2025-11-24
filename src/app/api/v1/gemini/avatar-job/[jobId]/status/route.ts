import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { QueueManager } from '../../../../../../../../../../server/src/shared/utils/queue';
import { AvatarGenerationJobData } from '../../../../../../../../../../server/src/shared/utils/queue/jobs/AvatarGenerationJob';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatar-job/:jobId/status
 * Get avatar generation job status
 * Requires authentication
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) => {
  await requireAuth(request);
  const { jobId } = await params;
  
  if (!jobId) {
    throw new Error('Job ID is required');
  }

  const queue = QueueManager.getQueue<AvatarGenerationJobData>('avatar-generation');
  const job = queue.getJob(jobId);

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  const status = queue.getJobStatus(jobId);
  const result = queue.getJobResult(jobId);

  return ApiResponseHelper.success(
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

export const config = apiRouteConfig.dynamic;

