import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { getAuthenticatedUser } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ModernMarketplace } from '../../../../../../../../../../../../server/src/domains/marketplace/modern';

/**
 * GET /api/v1/marketplace/recommendations/for-listing/:listingId
 * Get content-based recommendations for a specific listing
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  const queryParams = parseQueryParams(request);
  const { limit = '10' } = queryParams;
  const limitNum = Math.min(parseInt(limit as string, 10) || 10, 50);
  const user = await getAuthenticatedUser(request);

  // Get content-based recommendations for this listing
  const contentBased = await ModernMarketplace.recommendations.getContentBasedRecommendations(
    listingId,
    limitNum
  );

  // If user is authenticated, also get hybrid recommendations
  let hybrid: typeof contentBased = [];
  if (user) {
    hybrid = await ModernMarketplace.recommendations.getHybridRecommendations(
      user.id,
      listingId,
      limitNum
    );
  }

  return ApiResponseHelper.success({
    recommendations: hybrid.length > 0 ? hybrid : contentBased,
    type: hybrid.length > 0 ? 'hybrid' : 'content',
    listingId,
    count: hybrid.length > 0 ? hybrid.length : contentBased.length,
  }, 'Listing recommendations retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

