import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarService } from '@server/domains/gemini/services/avatarService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/my-avatars
 * Get user's avatar generation history
 * Requires authentication
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  const queryParams = parseQueryParams(request);
  const status = queryParams.status as 'pending' | 'processing' | 'completed' | 'failed' | 'all' | undefined;
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;

  if (status && !['pending', 'processing', 'completed', 'failed', 'all'].includes(status)) {
    throw new BadRequestError('Invalid status filter');
  }

  const result = await AvatarService.getUserAvatars(userId, {
    status: status || 'all',
    limit,
    offset,
  });

  return ApiResponseHelper.success(result, 'User avatars retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

