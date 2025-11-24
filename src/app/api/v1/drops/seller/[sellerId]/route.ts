import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropQueryService } from '../../../../../../../../../../server/src/domains/drops/services/dropQueryService';
import { DropService } from '../../../../../../../../../../server/src/domains/drops/services/dropService';

/**
 * GET /api/v1/drops/seller/:sellerId
 * Get unique drops for a seller
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ sellerId: string }> }
) => {
  const { sellerId } = await params;
  const queryParams = parseQueryParams(request);
  const status = (queryParams.status as 'all' | 'live' | 'upcoming' | 'ended') || 'all';
  
  const listings = await DropQueryService.getSellerDrops(sellerId, status);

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
  });

  return ApiResponseHelper.success(drops, 'Seller drops retrieved');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

