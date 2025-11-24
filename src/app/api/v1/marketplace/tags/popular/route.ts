import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { TagService } from '../../../../../../../../../../server/src/domains/marketplace/services/tagService';
import { PAGINATION } from '../../../../../../../../../../server/src/domains/marketplace/constants';

/**
 * GET /api/v1/marketplace/tags/popular
 * Get popular tags (most used)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit 
    ? parseInt(queryParams.limit as string, 10) 
    : PAGINATION.TAG_LIMIT;
  
  const tags = await TagService.getPopularTags(limit);
  
  return ApiResponseHelper.success(tags, 'Popular tags retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

