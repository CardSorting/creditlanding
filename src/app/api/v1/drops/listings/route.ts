import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';

/**
 * GET /api/v1/drops/listings
 * Get secondary marketplace listings for drops
 * 
 * Query parameters:
 * - limit: number of listings to return
 * - offset: pagination offset
 * - status: filter by status ('active' | 'sold' | 'cancelled')
 * - sellerId: filter by seller ID
 * - minPrice: minimum price filter
 * - maxPrice: maximum price filter
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAuth(request);
  const { searchParams } = new URL(request.url);
  
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const offset = parseInt(searchParams.get('offset') || '0', 10);
  const status = searchParams.get('status') as 'active' | 'sold' | 'cancelled' | undefined;
  const sellerId = searchParams.get('sellerId') || undefined;
  const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined;
  
  const result = await SecondaryMarketplaceService.getListings({
    limit,
    offset,
    status,
    sellerId,
    minPrice,
    maxPrice,
  });
  
  return ApiResponseHelper.success({
    listings: result.listings,
    total: result.total,
    limit,
    offset,
  }, 'Secondary listings retrieved successfully');
});

export const dynamic = 'force-dynamic';

