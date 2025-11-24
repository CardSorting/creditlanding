import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CreditOperations } from '../../../../../../../../server/src/domains/credits/services/creditOperations';

/**
 * POST /api/v1/credits/claim
 * Claim daily free credits
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  const wallet = await CreditOperations.claimDailyCredits(user.id);

  return ApiResponseHelper.success({
    balance: wallet.balance,
    message: 'Credits claimed successfully',
  }, 'Daily credits claimed successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

