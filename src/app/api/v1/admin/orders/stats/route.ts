import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAdmin } from '@/lib/server/api/auth';
import { OrderService } from '@server/domains/orders/services/orderService';

/**
 * GET /api/v1/admin/orders/stats
 * Get order statistics (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const stats = await OrderService.getOrderStats();
  return ApiResponseHelper.success(stats, 'Order statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

