import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { UserDesignService } from '../../../../../../../../../../../../server/src/domains/designs/services/userDesignService';

/**
 * GET /api/v1/designs/my/purchased
 * Get purchased designs
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const designs = await UserDesignService.getPurchasedDesigns(user.id);
  return ApiResponseHelper.success(designs, 'Purchased designs retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

