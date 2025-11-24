import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropOwnershipService } from '../../../../../../../../../../server/src/domains/drops/services/dropOwnershipService';

/**
 * GET /api/v1/drops/collection/stats
 * Get collection statistics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const stats = await DropOwnershipService.getCollectionStats(user.id);
  return ApiResponseHelper.success(stats, 'Collection statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

