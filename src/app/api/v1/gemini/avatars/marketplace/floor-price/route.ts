import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { AvatarMarketAnalytics } from '@server/domains/gemini/services/avatarMarketAnalytics';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

