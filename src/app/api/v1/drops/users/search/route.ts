import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropUserLookupService } from '../../../../../../../../../../server/src/domains/drops/services/dropUserLookupService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/users/search
 * Search users by username/handle (for transfer recipient lookup)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const q = queryParams.q as string | undefined;
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 10;

  if (!q || typeof q !== 'string' || q.length < 2) {
    throw new BadRequestError('Search query must be at least 2 characters');
  }

  const users = await DropUserLookupService.searchUsers(q, limit);
  return ApiResponseHelper.success(users, 'Users found');
});

export const config = apiRouteConfig.dynamic;

