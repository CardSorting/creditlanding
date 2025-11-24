import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ListingQueryService } from '@server/domains/marketplace/services/listingQueryService';

/**
 * GET /api/v1/marketplace/seller/listings
 * Get seller's own listings
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  // Use ListingQueryService for paginated results
  const result = await ListingQueryService.getListings({
    sellerId: user.id,
    includeInactive: true,
    buyerId: user.id, // Include purchased status
  });

  return ApiResponseHelper.success(result, 'Seller listings retrieved');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

