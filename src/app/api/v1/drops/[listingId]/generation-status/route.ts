import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { getDatabasePool } from '../../../../../../../../../../server/src/domains/drops/utils/database';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/:listingId/generation-status
 * Get trait generation status
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  
  if (!listingId) {
    throw new Error('Listing ID is required');
  }

  const pool = getDatabasePool();
  const result = await pool.query<{
    drop_generation_status: string;
    drop_generation_progress: number;
  }>(
    `
      SELECT 
        drop_generation_status,
        drop_generation_progress
      FROM marketplace_listings
      WHERE id = $1
    `,
    [listingId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  return ApiResponseHelper.success({
    status: result.rows[0].drop_generation_status,
    progress: result.rows[0].drop_generation_progress,
  }, 'Generation status retrieved');
});

export const config = apiRouteConfig.dynamic;

