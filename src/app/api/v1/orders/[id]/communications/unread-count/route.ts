import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderCommunicationService } from '@server/domains/orders/services/orderCommunicationService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

