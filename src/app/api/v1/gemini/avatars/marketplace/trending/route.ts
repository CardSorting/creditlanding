import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarMarketAnalytics } from '../../../../../../../../server/src/domains/gemini/services/avatarMarketAnalytics';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/marketplace/trending
 * Get trending avatars
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 10;
  
  if (limit > 50) {
    throw new BadRequestError('Maximum limit is 50');
  }
  
  const trending = await AvatarMarketAnalytics.getTrendingAvatars(limit);
  return ApiResponseHelper.success(trending, 'Trending avatars retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

