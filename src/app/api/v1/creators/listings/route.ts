import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ListingManagementService } from '../../../../../../../../../../server/src/domains/creators/services/listingManagementService';

/**
 * GET /api/v1/creators/listings
 * Get creator's listings with stats and analytics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const {
    status,
    includeDeleted,
    page,
    limit,
    sortBy,
    sortOrder,
  } = queryParams;

  const result = await ListingManagementService.getCreatorListings(user.id, {
    status: status as any,
    includeDeleted: includeDeleted === 'true',
    page: page ? parseInt(page as string, 10) : undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    sortBy: sortBy as any,
    sortOrder: sortOrder as any,
  });

  return ApiResponseHelper.success(result, 'Creator listings retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

