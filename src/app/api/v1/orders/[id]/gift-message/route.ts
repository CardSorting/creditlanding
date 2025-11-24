import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderGiftMessageService, CreateGiftMessageInput } from '../../../../../../../../../../server/src/domains/orders/services/orderGiftMessageService';
import { apiRouteConfig } from '@/lib/api/route-config';

const giftMessageSchema = z.object({
  fromName: z.string().min(1).max(255),
  toName: z.string().min(1).max(255),
  message: z.string().min(1).max(500),
});

/**
 * POST /api/v1/orders/:id/gift-message
 * Set gift message for an order
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, giftMessageSchema);
  
  const input: CreateGiftMessageInput = {
    fromName: validated.fromName,
    toName: validated.toName,
    message: validated.message,
  };

  const giftMessage = await OrderGiftMessageService.setGiftMessage(id, input);
  return ApiResponseHelper.created(giftMessage, 'Gift message set successfully');
});

/**
 * GET /api/v1/orders/:id/gift-message
 * Get gift message for an order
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

  const giftMessage = await OrderGiftMessageService.getGiftMessage(id);
  return ApiResponseHelper.success(giftMessage, 'Gift message retrieved successfully');
});

/**
 * DELETE /api/v1/orders/:id/gift-message
 * Delete gift message
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  await OrderGiftMessageService.deleteGiftMessage(id);
  return ApiResponseHelper.success({ success: true }, 'Gift message deleted successfully');
});

export const config = apiRouteConfig.dynamic;

