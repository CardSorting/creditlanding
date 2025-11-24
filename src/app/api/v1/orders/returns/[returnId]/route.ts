import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderReturnService, UpdateReturnInput } from '../../../../../../../../../../../server/src/domains/orders/services/orderReturnService';
import { requireAdmin } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';

const updateReturnSchema = z.object({
  returnStatus: z.enum(['requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled']).optional(),
  refundAmount: z.number().min(0).optional(),
  refundMethod: z.string().optional(),
  trackingNumber: z.string().optional(),
  adminNotes: z.string().max(2000).optional(),
});

/**
 * PATCH /api/v1/orders/returns/:returnId
 * Update return request (admin only)
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ returnId: string }> }
) => {
  await requireAdmin(request);
  const { returnId } = await params;
  
  if (!returnId) {
    throw new BadRequestError('Return ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, updateReturnSchema);
  
  const input: UpdateReturnInput = {
    returnStatus: validated.returnStatus,
    refundAmount: validated.refundAmount,
    refundMethod: validated.refundMethod,
    trackingNumber: validated.trackingNumber,
    adminNotes: validated.adminNotes,
  };

  const returnRequest = await OrderReturnService.updateReturn(returnId, input);
  return ApiResponseHelper.success(returnRequest, 'Return request updated successfully');
});

// Route segment config
export const config = apiRouteConfig.dynamic;

