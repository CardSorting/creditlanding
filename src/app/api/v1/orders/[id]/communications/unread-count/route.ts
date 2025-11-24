import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderCommunicationService } from '../../../../../../../../../../../server/src/domains/orders/services/orderCommunicationService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/orders/:id/communications/unread-count
 * Get unread communications count
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const count = await OrderCommunicationService.getUnreadCount(id);
  return ApiResponseHelper.success({ count }, 'Unread count retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

