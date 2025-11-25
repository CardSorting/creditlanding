import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CreditOperations } from '@server/domains/credits/services/creditOperations';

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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

