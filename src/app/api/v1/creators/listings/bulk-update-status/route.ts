import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { ListingManagementService } from '@server/domains/creators/services/listingManagementService';
import { bulkUpdateStatusSchema } from '@server/domains/creators/validators/listingManagement';

/**
 * POST /api/v1/creators/listings/bulk-update-status
 * Bulk update status for multiple listings (pause/resume)
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  const validated = validateRequest(body, bulkUpdateStatusSchema);
  const { listingIds, status } = validated;

  const result = await ListingManagementService.bulkUpdateStatus(
    user.id,
    listingIds,
    status as 'active' | 'paused'
  );

  return ApiResponseHelper.success(result, 'Listing statuses updated successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

