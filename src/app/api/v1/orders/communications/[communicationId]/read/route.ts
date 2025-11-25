import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderCommunicationService } from '@server/domains/orders/services/orderCommunicationService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

