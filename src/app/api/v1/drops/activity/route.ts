import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { DropActivityService } from '@server/domains/drops/services/dropActivityService';
import { getAuthenticatedUser } from '@/lib/server/api/auth';

/**
 * GET /api/v1/drops/activity
 * Get recent activity feed (global or user-specific)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await getAuthenticatedUser(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  const activityType = queryParams.activityType as any;

  let result;
  if (user?.id) {
    // User-specific activity
    result = await DropActivityService.getUserActivity(user.id, {
      limit,
      offset,
    });
  } else {
    // Global activity
    result = await DropActivityService.getRecentActivity({
      limit,
      offset,
      activityType,
    });
  }

  return ApiResponseHelper.success(result, 'Activity feed retrieved');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

