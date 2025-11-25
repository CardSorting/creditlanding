import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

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
  
  // For now, return an error indicating this needs implementation
  // In the future, this should:
  // 1. Verify the user owns the token
  // 2. Create a secondary listing
  // 3. Return the listing details
  
  return ApiResponseHelper.error(
    `List token endpoint for token ${tokenId} not yet implemented`,
    'Not Implemented',
    501
  );
});

export const dynamic = 'force-dynamic';

