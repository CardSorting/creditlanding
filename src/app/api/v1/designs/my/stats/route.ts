import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { UserDesignService } from '@server/domains/designs/services/userDesignService';

/**
 * GET /api/v1/designs/my/stats
 * Get current user's design statistics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const stats = await UserDesignService.getUserStats(user.id);
  return ApiResponseHelper.success(stats, 'User design statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

