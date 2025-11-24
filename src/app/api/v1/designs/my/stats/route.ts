import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { UserDesignService } from '../../../../../../../../../../../../server/src/domains/designs/services/userDesignService';

/**
 * GET /api/v1/designs/my/stats
 * Get current user's design statistics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const stats = await UserDesignService.getUserStats(user.id);
  return ApiResponseHelper.success(stats, 'User design statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

