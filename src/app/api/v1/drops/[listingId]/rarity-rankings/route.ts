import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropAnalyticsService } from '../../../../../../../../../../server/src/domains/drops/services/dropAnalyticsService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/:listingId/rarity-rankings
 * Get rarity rankings for a collection
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  const queryParams = parseQueryParams(request);
  
  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  
  const result = await DropAnalyticsService.getRarityRankings(listingId, {
    limit,
    offset,
  });

  return ApiResponseHelper.success(result, 'Rarity rankings retrieved');
});

export const config = apiRouteConfig.dynamic;

