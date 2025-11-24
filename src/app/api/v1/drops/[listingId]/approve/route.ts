import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError, NotFoundError } from '@/lib/api/error-handler';
import { DropCurationService } from '../../../../../../../../../../server/src/domains/drops/services/dropCurationService';
import { getDatabasePool } from '../../../../../../../../../../server/src/domains/drops/utils/database';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * POST /api/v1/drops/:listingId/approve
 * Approve drop for going live
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  if (!listingId) {
    throw new Error('Listing ID is required');
  }

  // Verify listing exists
  const pool = getDatabasePool();
  const listingResult = await pool.query<{
    seller_id: string;
    drop_curation_status: string;
  }>(
    `
      SELECT seller_id, drop_curation_status
      FROM marketplace_listings
      WHERE id = $1
    `,
    [listingId]
  );

  if (listingResult.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  // Run curation first
  const curation = await DropCurationService.curateDrop(listingId);

  if (!curation.isValid) {
    throw new BadRequestError('Drop does not meet curation criteria');
  }

  // Approve drop
  await pool.query(
    `
      UPDATE marketplace_listings
      SET 
        drop_curation_status = 'approved',
        drop_curation_approved_at = NOW(),
        drop_curation_approved_by = $1,
        updated_at = NOW()
      WHERE id = $2
    `,
    [user.id, listingId]
  );

  return ApiResponseHelper.success({ listingId, approved: true }, 'Drop approved');
});

export const config = apiRouteConfig.dynamic;

