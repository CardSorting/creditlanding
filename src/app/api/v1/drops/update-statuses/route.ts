import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { DropService } from '../../../../../../../../server/src/domains/drops/services/dropService';

/**
 * POST /api/v1/drops/update-statuses
 * Manually trigger drop status updates (also runs automatically via scheduler)
 * Admin recommended but not required
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const updatedCount = await DropService.updateAllDropStatuses();
  return ApiResponseHelper.success({ updatedCount }, 'Drop statuses updated');
});

