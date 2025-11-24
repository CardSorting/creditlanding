import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { DropTransferService } from '../../../../../../../../../../server/src/domains/drops/services/dropTransferService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/collection/transfers
 * Get user's transfer history
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  const direction = queryParams.direction as 'sent' | 'received' | 'all' | undefined;

  const result = await DropTransferService.getUserTransferHistory(user.id, {
    limit,
    offset,
    direction,
  });

  return ApiResponseHelper.success(result, 'Transfer history retrieved');
});

export const config = apiRouteConfig.dynamic;

