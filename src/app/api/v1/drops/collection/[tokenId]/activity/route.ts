import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropActivityService } from '../../../../../../../../../../server/src/domains/drops/services/dropActivityService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/collection/:tokenId/activity
 * Get activity feed for a token
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  const queryParams = parseQueryParams(request);
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  
  const result = await DropActivityService.getTokenActivity(tokenId, {
    limit,
    offset,
  });

  return ApiResponseHelper.success(result, 'Activity feed retrieved');
});

export const config = apiRouteConfig.dynamic;

