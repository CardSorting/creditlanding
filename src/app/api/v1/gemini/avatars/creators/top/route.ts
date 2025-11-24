import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarMarketplaceService } from '../../../../../../../../server/src/domains/gemini/services/avatarMarketplaceService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/creators/top
 * Get top creators
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 10;

  if (limit > 50) {
    throw new BadRequestError('Maximum limit is 50');
  }

  const creators = await AvatarMarketplaceService.getTopCreators(limit);

  return ApiResponseHelper.success(creators, 'Top creators retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

