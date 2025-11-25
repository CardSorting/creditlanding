import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CartService } from '@/lib/server/domains/cart/services/cartService';

interface RouteParams {
  params: Promise<{ itemId: string }>;
}

/**
 * PATCH /api/v1/cart/items/[itemId]
 * Update cart item
 * Updates cart item in the database
 */
export const PATCH = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const user = await requireAuth(request);
  const { itemId } = await params;
  const updates = await request.json();
  
  // Validate updates
  if (!updates || typeof updates !== 'object') {
    return ApiResponseHelper.badRequest('Invalid update data');
  }
  
  const updatedItem = await CartService.updateItem(user.id, itemId, {
    quantity: updates.quantity,
    metadata: updates.metadata,
  });
  
  return ApiResponseHelper.success(updatedItem, 'Cart item updated successfully');
});

/**
 * DELETE /api/v1/cart/items/[itemId]
 * Remove item from cart
 * Removes cart item from the database
 */
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const user = await requireAuth(request);
  const { itemId } = await params;
  
  await CartService.removeItem(user.id, itemId);
  
  return ApiResponseHelper.success(null, 'Item removed from cart successfully');
});

export const dynamic = 'force-dynamic';

