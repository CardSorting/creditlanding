import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CreatorService } from '../../../../../../../../../../server/src/domains/creators/services/creatorService';

/**
 * GET /api/v1/creators/top
 * Get top creators
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 4;
  const topCreators = CreatorService.getTop(limit);
  return ApiResponseHelper.success({ data: topCreators }, 'Top creators retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

