import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';

interface RouteParams {
  params: Promise<{ tokenId: string }>;
}

/**
 * POST /api/v1/drops/collection/[tokenId]/list
 * List a token for sale on the secondary marketplace
 */
export const POST = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const user = await requireAuth(request);
  const { tokenId } = await params;
  const body = await request.json();
  const { priceCredits } = body;
  
  // Validate price
  if (!priceCredits || typeof priceCredits !== 'number' || priceCredits <= 0) {
    return ApiResponseHelper.badRequest('Valid priceCredits is required');
  }
  
  const listing = await SecondaryMarketplaceService.createListing(
    tokenId,
    user.id,
    priceCredits
  );
  
  return ApiResponseHelper.success(listing, 'Token listed for sale successfully');
});

export const dynamic = 'force-dynamic';

