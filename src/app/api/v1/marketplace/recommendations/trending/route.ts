import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ModernMarketplace } from '../../../../../../../../../../server/src/domains/marketplace/modern';

/**
 * GET /api/v1/marketplace/recommendations/trending
 * Get trending listings
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const { limit = '20' } = queryParams;
  const limitNum = Math.min(parseInt(limit as string, 10) || 20, 50);

  const recommendations = await ModernMarketplace.recommendations.getTrendingListings(limitNum);

  return ApiResponseHelper.success({
    recommendations,
    type: 'trending',
    count: recommendations.length,
  }, 'Trending listings retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

