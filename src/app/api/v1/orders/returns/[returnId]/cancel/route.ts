import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderReturnService } from '@server/domains/orders/services/orderReturnService';

/**
 * POST /api/v1/orders/returns/:returnId/cancel
 * Cancel return request
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ returnId: string }> }
) => {
  const user = await requireAuth(request);
  const { returnId } = await params;
  
  if (!returnId) {
    throw new BadRequestError('Return ID is required');
  }

  const returnRequest = await OrderReturnService.cancelReturn(returnId, user.id);
  return ApiResponseHelper.success(returnRequest, 'Return request cancelled successfully');
});

// Route segment config
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

