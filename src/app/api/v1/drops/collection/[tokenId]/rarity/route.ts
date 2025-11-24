import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { DropAnalyticsService } from '../../../../../../../../../../server/src/domains/drops/services/dropAnalyticsService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/collection/:tokenId/rarity
 * Get rarity score for a token
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const rarity = await DropAnalyticsService.calculateRarityScore(tokenId);
  if (!rarity) {
    throw new BadRequestError('Token not found');
  }
  
  return ApiResponseHelper.success(rarity, 'Rarity score retrieved');
});

export const config = apiRouteConfig.dynamic;

