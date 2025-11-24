import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarMarketAnalytics } from '../../../../../../../../server/src/domains/gemini/services/avatarMarketAnalytics';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/marketplace/floor-price
 * Get floor price with optional filters
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  
  const sellerId = queryParams.sellerId as string | undefined;
  const minPrice = queryParams.minPrice ? parseInt(queryParams.minPrice as string, 10) : undefined;
  const maxPrice = queryParams.maxPrice ? parseInt(queryParams.maxPrice as string, 10) : undefined;
  const attributionType = queryParams.attributionType as string | undefined;

  const floorPrice = await AvatarMarketAnalytics.getFloorPrice({
    sellerId,
    minPrice,
    maxPrice,
    attributionType,
  });

  return ApiResponseHelper.success(floorPrice, 'Floor price retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

