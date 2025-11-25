import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CartService } from '@/lib/server/domains/cart/services/cartService';

/**
 * GET /api/v1/cart
 * Get user's cart items
 * Retrieves cart items from the database
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  const items = await CartService.getCartItems(user.id);
  
  return ApiResponseHelper.success(items, 'Cart retrieved successfully');
});

/**
 * DELETE /api/v1/cart
 * Clear user's cart
 * Removes all cart items from the database
 */
export const DELETE = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  
  await CartService.clearCart(user.id);
  
  return ApiResponseHelper.success(null, 'Cart cleared successfully');
});

export const dynamic = 'force-dynamic';

