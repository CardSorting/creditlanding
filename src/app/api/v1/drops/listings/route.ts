import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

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
  // Note: Query parameters extracted but not used in current implementation
  // const status = searchParams.get('status') || 'active';
  // const sellerId = searchParams.get('sellerId') || undefined;
  // const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined;
  // const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined;
  
  // For now, return empty listings
  // In the future, this should query the secondary marketplace listings from the database
  // using the extracted query parameters for filtering
  return ApiResponseHelper.success({
    listings: [],
    total: 0,
    limit,
    offset,
  }, 'Secondary listings retrieved successfully');
});

export const dynamic = 'force-dynamic';

