import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { DesignService } from '../../../../../../../../../../server/src/domains/designs/services/designService';

/**
 * GET /api/v1/designs/stats
 * Get gallery statistics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const stats = DesignService.getStats();
  return ApiResponseHelper.success(stats, 'Design statistics retrieved successfully');
});

