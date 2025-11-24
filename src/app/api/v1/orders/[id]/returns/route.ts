import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderReturnService, CreateReturnInput } from '../../../../../../../../../../server/src/domains/orders/services/orderReturnService';
import { apiRouteConfig } from '@/lib/api/route-config';

const createReturnSchema = z.object({
  returnReason: z.enum(['defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other']),
  reasonDescription: z.string().max(1000).optional(),
});

/**
 * POST /api/v1/orders/:id/returns
 * Create a return request
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, createReturnSchema);
  
  const input: CreateReturnInput = {
    orderId: id,
    userId: user.id,
    returnReason: validated.returnReason,
    reasonDescription: validated.reasonDescription,
  };

  const returnRequest = await OrderReturnService.createReturn(input);
  return ApiResponseHelper.created(returnRequest, 'Return request created successfully');
});

/**
 * GET /api/v1/orders/:id/returns
 * Get return request for an order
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

  const userId = user.role !== 'admin' ? user.id : undefined;
  const returnRequest = await OrderReturnService.getReturnByOrderId(id, userId);
  
  return ApiResponseHelper.success(returnRequest, 'Return request retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

