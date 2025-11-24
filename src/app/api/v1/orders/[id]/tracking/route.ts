import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../server/src/domains/orders/services/orderService';
import { OrderStatusHistoryService } from '../../../../../../../../../server/src/domains/orders/services/orderStatusHistoryService';
import { OrderNotesService } from '../../../../../../../../../server/src/domains/orders/services/orderNotesService';

/**
 * GET /api/v1/orders/:id/tracking
 * Get order tracking information including status history
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  // Get order (verifies ownership)
  const userId = user.role !== 'admin' ? user.id : undefined;
  const order = await OrderService.getOrderById(id, userId);

  // Get status history
  const statusHistory = await OrderStatusHistoryService.getHistory(id);

  // Get notes (filtered by user role)
  const notes = await OrderNotesService.getNotes(id, user.id, user.role);

  return ApiResponseHelper.success(
    {
      order,
      statusHistory,
      notes,
    },
    'Order tracking information retrieved successfully'
  );
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

