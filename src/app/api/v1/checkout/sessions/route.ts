import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CheckoutSessionService } from '../../../../../../../../../../server/src/domains/orders/services/checkoutSessionService';
import { CreateCheckoutSessionDTO } from '../../../../../../../../../../server/src/domains/orders/dto/checkout.dto';

/**
 * POST /api/v1/checkout/sessions
 * Create a new checkout session
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  const dto = new CreateCheckoutSessionDTO();
  const validated = dto.validate(body) as any;

  const session = await CheckoutSessionService.createSession(user.id, validated);
  return ApiResponseHelper.created(session, 'Checkout session created successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

