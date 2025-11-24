import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../../server/src/domains/orders/services/orderService';
import { OrderNotesService } from '../../../../../../../../../../server/src/domains/orders/services/orderNotesService';

/**
 * DELETE /api/v1/orders/:id/notes/:noteId
 * Delete an order note
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string; noteId: string }> }
) => {
  const user = await requireAuth(request);
  const { id, noteId } = await params;
  
  if (!id || !noteId) {
    throw new BadRequestError('Order ID and Note ID are required');
  }

  // Verify order exists and user has access
  const userId = user.role !== 'admin' ? user.id : undefined;
  await OrderService.getOrderById(id, userId);

  await OrderNotesService.deleteNote(noteId, user.id, user.role);
  return ApiResponseHelper.success({ success: true }, 'Order note deleted successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

