import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropOwnershipService } from '../../../../../../../../../server/src/domains/drops/services/dropOwnershipService';

/**
 * GET /api/v1/drops/:listingId/tokens
 * Get all ownership tokens for a specific drop
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  const queryParams = parseQueryParams(request);

  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;

  const result = await DropOwnershipService.getDropTokens(listingId, {
    limit,
    offset,
  });

  return ApiResponseHelper.success(result, 'Drop tokens retrieved');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

