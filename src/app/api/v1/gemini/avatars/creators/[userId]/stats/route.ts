import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { AvatarMarketplaceService } from '../../../../../../../../../../server/src/domains/gemini/services/avatarMarketplaceService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/creators/:userId/stats
 * Get creator statistics
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) => {
  const { userId } = await params;

  const stats = await AvatarMarketplaceService.getCreatorStats(userId);

  return ApiResponseHelper.success(stats, 'Creator statistics retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

