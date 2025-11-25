import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';

interface RouteParams {
  params: Promise<{ listingId: string }>;
}

/**
 * POST /api/v1/drops/listings/[listingId]/purchase
 * Purchase a secondary marketplace listing
 */
export const POST = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  const result = await SecondaryMarketplaceService.purchaseListing(
    listingId,
    user.id
  );
  
  return ApiResponseHelper.success(result, 'Listing purchased successfully');
});

export const dynamic = 'force-dynamic';

