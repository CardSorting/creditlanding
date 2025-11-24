import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { WalletService } from '../../../../../../../../../../server/src/domains/marketplace/services/walletService';

/**
 * POST /api/v1/marketplace/seller/credits/claim
 * Claim daily free credits
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  // Use WalletService which handles transaction internally
  const wallet = await WalletService.claimDailyCredits(user.id);
  
  return ApiResponseHelper.success(wallet, 'Daily credits claimed');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

