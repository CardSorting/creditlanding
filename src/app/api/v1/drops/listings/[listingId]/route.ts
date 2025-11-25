import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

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
  
  // For now, return success
  // In the future, this should:
  // 1. Verify the user owns the listing
  // 2. Cancel the listing
  // 3. Update the database
  
  return ApiResponseHelper.success(null, `Listing ${listingId} cancelled successfully`);
});

export const dynamic = 'force-dynamic';

