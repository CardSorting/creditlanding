import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { DropOwnershipService } from '@server/domains/drops/services/dropOwnershipService';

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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

