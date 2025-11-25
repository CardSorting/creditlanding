import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CartService } from '@/lib/server/domains/cart/services/cartService';

/**
 * POST /api/v1/cart/items
 * Add item to cart
 * Stores cart items in the database for backend sync capability
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const item = await request.json();
  
  // Validate item structure
  if (!item || !item.id || !item.type || !item.itemId) {
    return ApiResponseHelper.badRequest('Invalid cart item. Required fields: id, type, itemId');
  }
  
  const cartItem = await CartService.addItem(user.id, {
    id: item.id,
    type: item.type,
    itemId: item.itemId,
    quantity: item.quantity,
    metadata: item.metadata,
  });
  
  return ApiResponseHelper.success(cartItem, 'Item added to cart successfully');
});

export const dynamic = 'force-dynamic';

