import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { CreditOperations } from '@server/domains/credits/services/creditOperations';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/credits/balance
 * Get current balance
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  const balance = await CreditOperations.getBalance(user.id);

  return ApiResponseHelper.success({ balance }, 'Balance retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

