import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderCommunicationService } from '../../../../../../../../../../../server/src/domains/orders/services/orderCommunicationService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * POST /api/v1/orders/communications/:communicationId/read
 * Mark communication as read
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ communicationId: string }> }
) => {
  await requireAuth(request);
  const { communicationId } = await params;
  
  if (!communicationId) {
    throw new BadRequestError('Communication ID is required');
  }

  await OrderCommunicationService.markAsRead(communicationId);
  return ApiResponseHelper.success({ success: true }, 'Communication marked as read');
});

export const config = apiRouteConfig.dynamic;

