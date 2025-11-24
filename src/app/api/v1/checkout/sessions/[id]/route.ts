import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CheckoutSessionService } from '../../../../../../../../../../../../server/src/domains/orders/services/checkoutSessionService';
import { UpdateCheckoutSessionDTO } from '../../../../../../../../../../../../server/src/domains/orders/dto/checkout.dto';

/**
 * GET /api/v1/checkout/sessions/:id
 * Get a checkout session by ID
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Session ID is required');
  }

  const session = await CheckoutSessionService.getSession(id, user.id);
  return ApiResponseHelper.success(session, 'Checkout session retrieved successfully');
});

/**
 * PATCH /api/v1/checkout/sessions/:id
 * Update a checkout session
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Session ID is required');
  }

  const body = await request.json();
  const dto = new UpdateCheckoutSessionDTO();
  const validated = dto.validate(body) as any;

  const session = await CheckoutSessionService.updateSession(id, user.id, validated);
  return ApiResponseHelper.success(session, 'Checkout session updated successfully');
});

/**
 * DELETE /api/v1/checkout/sessions/:id
 * Delete a checkout session
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Session ID is required');
  }

  await CheckoutSessionService.deleteSession(id, user.id);
  return ApiResponseHelper.success({ success: true }, 'Checkout session deleted successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

