import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { getDatabasePool } from '../../../../../../../../../../server/src/domains/drops/utils/database';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/:listingId/curation-report
 * Get curation report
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
    drop_curation_report: any;
    drop_curation_score: number;
    drop_curation_status: string;
  }>(
    `
      SELECT 
        drop_curation_report,
        drop_curation_score,
        drop_curation_status
      FROM marketplace_listings
      WHERE id = $1
    `,
    [listingId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  return ApiResponseHelper.success({
    report: result.rows[0].drop_curation_report,
    score: result.rows[0].drop_curation_score,
    status: result.rows[0].drop_curation_status,
  }, 'Curation report retrieved');
});

export const config = apiRouteConfig.dynamic;

