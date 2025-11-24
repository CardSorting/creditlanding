import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ModernMarketplace } from '../../../../../../../../server/src/domains/marketplace/modern';

/**
 * GET /api/v1/marketplace/recommendations
 * Get personalized recommendations for the authenticated user
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  const { listingId, limit = '10', type = 'hybrid', tags, minPrice, maxPrice, sellers } = queryParams;
  
  const limitNum = Math.min(parseInt(limit as string, 10) || 10, 50);

  let recommendations;
  switch (type) {
    case 'collaborative':
      recommendations = await ModernMarketplace.recommendations.getCollaborativeRecommendations(
        user.id,
        limitNum
      );
      break;
    case 'trending':
      recommendations = await ModernMarketplace.recommendations.getTrendingListings(limitNum);
      break;
    case 'personalized':
      recommendations = await ModernMarketplace.recommendations.getPersonalizedRecommendations(
        user.id,
        {
          tags: tags 
            ? (Array.isArray(tags) ? tags as string[] : [tags as string]) 
            : undefined,
          priceRange: minPrice || maxPrice
            ? {
                min: minPrice ? parseInt(minPrice as string, 10) : 0,
                max: maxPrice ? parseInt(maxPrice as string, 10) : Infinity,
              }
            : undefined,
          sellers: sellers
            ? (Array.isArray(sellers) ? sellers as string[] : [sellers as string])
            : undefined,
        },
        limitNum
      );
      break;
    case 'hybrid':
    default:
      recommendations = await ModernMarketplace.recommendations.getHybridRecommendations(
        user.id,
        listingId as string | undefined,
        limitNum
      );
      break;
  }

  return ApiResponseHelper.success({
    recommendations,
    type,
    count: recommendations.length,
  }, 'Recommendations retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

