import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { AvatarMarketAnalytics } from '@server/domains/gemini/services/avatarMarketAnalytics';

/**
 * GET /api/v1/gemini/avatars/marketplace/insights
 * Get comprehensive market insights
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const insights = await AvatarMarketAnalytics.getMarketInsights();
  return ApiResponseHelper.success(insights, 'Market insights retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

