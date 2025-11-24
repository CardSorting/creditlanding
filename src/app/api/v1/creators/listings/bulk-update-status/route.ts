import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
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
  const { listingIds, status } = validated as { listingIds: string[]; status: string };

  const result = await ListingManagementService.bulkUpdateStatus(
    user.id,
    listingIds,
    status
  );

  return ApiResponseHelper.success(result, 'Listing statuses updated successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

