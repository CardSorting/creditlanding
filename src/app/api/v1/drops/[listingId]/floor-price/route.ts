import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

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
  
  // For now, return null floor price
  // In the future, this should calculate the floor price from active secondary listings
  return ApiResponseHelper.success({
    floorPrice: null,
  }, 'Floor price retrieved successfully');
});

export const dynamic = 'force-dynamic';

