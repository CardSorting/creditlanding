import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

/**
 * POST /api/v1/cart/items
 * Add item to cart
 * Note: Cart is primarily stored in localStorage, this endpoint provides backend sync capability
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const item = await request.json();
  
  // Validate item structure
  if (!item || !item.id) {
    return ApiResponseHelper.badRequest('Invalid cart item');
  }
  
  // Add timestamps if not present
  const cartItem = {
    ...item,
    addedAt: item.addedAt || new Date().toISOString(),
    updatedAt: item.updatedAt || new Date().toISOString(),
  };
  
  // For now, just return the item
  // In the future, this could store in a database table
  return ApiResponseHelper.success(cartItem, 'Item added to cart successfully');
});

export const dynamic = 'force-dynamic';

