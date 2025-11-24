import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarMarketAnalytics } from '@server/domains/gemini/services/avatarMarketAnalytics';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/marketplace/price-history
 * Get price history
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const days = queryParams.days ? parseInt(queryParams.days as string, 10) : 30;
  
  if (days > 365) {
    throw new BadRequestError('Maximum days is 365');
  }
  
  const history = await AvatarMarketAnalytics.getPriceHistory(days);
  return ApiResponseHelper.success(history, 'Price history retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

