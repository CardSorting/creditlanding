import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropQueryService } from '../../../../../../../../server/src/domains/drops/services/dropQueryService';
import { DropService } from '../../../../../../../../server/src/domains/drops/services/dropService';

/**
 * GET /api/v1/drops/upcoming
 * Get upcoming drops (scheduled drops that haven't started yet)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 20;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : 0;
  
  const listings = await DropQueryService.getUpcomingDrops(limit, offset);

  // Enrich with drop info
  const drops = listings.map(listing => {
    const dropInfo = DropService.getDropInfo({
      is_drop: listing.is_drop,
      drop_start_time: listing.drop_start_time,
      drop_end_time: listing.drop_end_time,
      drop_status: listing.drop_status,
      drop_teaser: listing.drop_teaser,
      stock_limit: listing.stock_limit,
      stock_available: listing.stock_available,
      drop_collection_name: listing.drop_collection_name,
      drop_rarity: listing.drop_rarity,
      drop_traits: listing.drop_traits,
    });
    return {
      ...listing,
      dropInfo,
    };
  }).sort((a, b) => {
    // Sort by drop start time (soonest first)
    const aTime = a.dropInfo?.dropStartTime?.getTime() || 0;
    const bTime = b.dropInfo?.dropStartTime?.getTime() || 0;
    return aTime - bTime;
  });

  return ApiResponseHelper.success(drops, 'Upcoming drops retrieved');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

