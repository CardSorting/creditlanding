import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropService } from '@server/domains/drops/services/dropService';

/**
 * POST /api/v1/drops/update-statuses
 * Manually trigger drop status updates (also runs automatically via scheduler)
 * Admin recommended but not required
 */
export const POST = withErrorHandler(async (_request: NextRequest) => {
  const updatedCount = await DropService.updateAllDropStatuses();
  return ApiResponseHelper.success({ updatedCount }, 'Drop statuses updated');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

