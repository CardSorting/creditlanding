import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CheckoutSessionService } from '../../../../../../../../../../../../../../server/src/domains/orders/services/checkoutSessionService';

/**
 * GET /api/v1/checkout/sessions/active/:designSetId
 * Get active checkout session for a design set
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ designSetId: string }> }
) => {
  const user = await requireAuth(request);
  const { designSetId } = await params;
  
  if (!designSetId) {
    throw new BadRequestError('Design set ID is required');
  }

  const session = await CheckoutSessionService.getActiveSession(user.id, designSetId);
  return ApiResponseHelper.success(session || null, 'Active checkout session retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

