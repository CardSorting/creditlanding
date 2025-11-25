import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { AvatarMarketAnalytics } from '@server/domains/gemini/services/avatarMarketAnalytics';

/**
 * GET /api/v1/gemini/avatars/marketplace/stats
 * Get market statistics
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const stats = await AvatarMarketAnalytics.getMarketStats();
  return ApiResponseHelper.success(stats, 'Market statistics retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

