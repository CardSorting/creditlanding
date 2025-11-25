import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

/**
 * GET /api/v1/cart
 * Get user's cart items
 * Note: Cart is primarily stored in localStorage, this endpoint provides backend sync capability
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  // For now, return empty cart since cart is primarily localStorage-based
  // In the future, this could sync with a database table
  return ApiResponseHelper.success([], 'Cart retrieved successfully');
});

/**
 * DELETE /api/v1/cart
 * Clear user's cart
 */
export const DELETE = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  // Cart cleared (primarily handled by localStorage)
  return ApiResponseHelper.success(null, 'Cart cleared successfully');
});

export const dynamic = 'force-dynamic';

