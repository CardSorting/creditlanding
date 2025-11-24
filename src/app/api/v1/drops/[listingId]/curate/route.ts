import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { NotFoundError } from '@/lib/api/error-handler';
import { DropCurationService } from '../../../../../../../../../../server/src/domains/drops/services/dropCurationService';
import { getDatabasePool } from '../../../../../../../../../../server/src/domains/drops/utils/database';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * POST /api/v1/drops/:listingId/curate
 * Curate a drop collection
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  await requireAuth(request);
  const { listingId } = await params;
  
  if (!listingId) {
    throw new Error('Listing ID is required');
  }

  // Verify listing exists
  const pool = getDatabasePool();
  const listingResult = await pool.query<{
    seller_id: string;
  }>(
    `
      SELECT seller_id
      FROM marketplace_listings
      WHERE id = $1
    `,
    [listingId]
  );

  if (listingResult.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  const curation = await DropCurationService.curateDrop(listingId);
  return ApiResponseHelper.success(curation, 'Curation completed');
});

export const config = apiRouteConfig.dynamic;

