import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderReturnService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderReturnService';
import { apiRouteConfig } from '@/lib/api/route-config';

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
export const config = apiRouteConfig.dynamic;

