import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { DropAnalyticsService } from '../../../../../../../../../../server/src/domains/drops/services/dropAnalyticsService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/:listingId/analytics
 * Get collection analytics (floor price, volume, rarity distribution)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  
  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const analytics = await DropAnalyticsService.getCollectionAnalytics(listingId);
  if (!analytics) {
    throw new BadRequestError('Collection not found');
  }
  
  return ApiResponseHelper.success(analytics, 'Analytics retrieved');
});

export const config = apiRouteConfig.dynamic;

