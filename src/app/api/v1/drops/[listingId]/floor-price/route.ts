import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';

interface RouteParams {
  params: Promise<{ listingId: string }>;
}

/**
 * GET /api/v1/drops/[listingId]/floor-price
 * Get the floor price for a drop listing
 */
export const GET = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  await requireAuth(request);
  const { listingId } = await params;
  
  const floorPrice = await SecondaryMarketplaceService.getFloorPrice(listingId);
  
  return ApiResponseHelper.success({
    floorPrice,
  }, 'Floor price retrieved successfully');
});

export const dynamic = 'force-dynamic';

