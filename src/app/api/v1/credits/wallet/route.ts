import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CreditOperations } from '../../../../../../../../server/src/domains/credits/services/creditOperations';

/**
 * GET /api/v1/credits/wallet
 * Get wallet summary
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const includePurchases = queryParams.includePurchases === 'true';

  const summary = await CreditOperations.getWalletSummary(user.id, {
    transactionLimit: limit,
    includePurchases,
  });

  return ApiResponseHelper.success(summary, 'Wallet summary retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

