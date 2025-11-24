import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { QueueManager } from '../../../../../../../../../../server/src/shared/utils/queue';
import { CardDesignJobData } from '../../../../../../../../../../server/src/shared/utils/queue/jobs/CardDesignJob';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/job/:jobId/status
 * Get card design job status
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) => {
  const { jobId } = await params;
  
  if (!jobId) {
    throw new Error('Job ID is required');
  }

  const queue = QueueManager.getQueue<CardDesignJobData>('card-design');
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

