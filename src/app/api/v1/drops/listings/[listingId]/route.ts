import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';

interface RouteParams {
  params: Promise<{ listingId: string }>;
}

/**
 * DELETE /api/v1/drops/listings/[listingId]
 * Cancel a secondary marketplace listing
 */
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  const listing = await SecondaryMarketplaceService.cancelListing(
    listingId,
    user.id
  );
  
  return ApiResponseHelper.success(listing, `Listing ${listingId} cancelled successfully`);
});

export const dynamic = 'force-dynamic';

