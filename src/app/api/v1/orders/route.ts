import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../server/src/domains/orders/services/orderService';
import { CreatePrintOrderDTO, OrderQueryDTO } from '../../../../../../../../server/src/domains/orders/dto';
import { v4 as uuidv4 } from 'uuid';

/**
 * POST /api/v1/orders
 * Create a new print order
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  const dto = new CreatePrintOrderDTO();
  const validated = dto.validate(body) as any;
  
  // Generate idempotency key if not provided
  const idempotencyKey = request.headers.get('idempotency-key') || uuidv4();
  validated.idempotencyKey = idempotencyKey;

  const order = await OrderService.createOrder(user.id, validated);
  
  const response = ApiResponseHelper.created(order, 'Print order created successfully');
  response.headers.set('Idempotency-Key', idempotencyKey);
  
  return response;
});

/**
 * GET /api/v1/orders
 * Get orders (filtered by user or admin view)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const dto = new OrderQueryDTO();
  const validated = dto.validate(queryParams) as any;

  // If not admin, only show user's orders
  if (user.role !== 'admin') {
    validated.userId = user.id;
  }

  const result = await OrderService.getOrders(validated);
  return ApiResponseHelper.success(result, 'Orders retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

