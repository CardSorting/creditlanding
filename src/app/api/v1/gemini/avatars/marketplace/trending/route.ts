import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { AvatarMarketAnalytics } from '@server/domains/gemini/services/avatarMarketAnalytics';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

