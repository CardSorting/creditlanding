import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { parseQueryParams } from '@/lib/server/api/validator';
import { CreditOperations } from '@server/domains/credits/services/creditOperations';
import { TRANSACTION_TYPE, type TransactionType } from '@server/domains/credits/constants';

/**
 * GET /api/v1/credits/transactions
 * Get transaction history
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;
  
  // Validate and type the transaction type parameter
  const typeParam = queryParams.type as string | undefined;
  const validTypes = Object.values(TRANSACTION_TYPE);
  const type: TransactionType | undefined = typeParam && validTypes.includes(typeParam as TransactionType)
    ? (typeParam as TransactionType)
    : undefined;
  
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

