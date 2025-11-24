import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CreditOperations } from '@server/domains/credits/services/creditOperations';

/**
 * GET /api/v1/credits/transactions
 * Get transaction history
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  const type = queryParams.type as string | undefined;
  const startDate = queryParams.startDate ? new Date(queryParams.startDate as string) : undefined;
  const endDate = queryParams.endDate ? new Date(queryParams.endDate as string) : undefined;

  const transactions = await CreditOperations.getTransactions(user.id, {
    limit,
    offset,
    type,
    startDate,
    endDate,
  });

  return ApiResponseHelper.success({ transactions }, 'Transactions retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

