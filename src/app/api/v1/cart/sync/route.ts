import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CartService } from '@/lib/server/domains/cart/services/cartService';

/**
 * POST /api/v1/cart/sync
 * Sync cart items to backend
 * Stores cart items in the database for backend sync capability
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  const { items } = body;
  
  // Validate items array
  if (!Array.isArray(items)) {
    return ApiResponseHelper.badRequest('Items must be an array');
  }
  
  // Validate each item has required fields
  for (const item of items) {
    if (!item.id || !item.type || !item.itemId) {
      return ApiResponseHelper.badRequest(
        'Each item must have id, type, and itemId fields'
      );
    }
  }
  
  const syncedItems = await CartService.syncCartItems(
    user.id,
    items.map((item) => ({
      id: item.id,
      type: item.type,
      itemId: item.itemId,
      quantity: item.quantity,
      metadata: item.metadata,
    }))
  );
  
  return ApiResponseHelper.success(
    { items: syncedItems },
    'Cart synced successfully'
  );
});

export const dynamic = 'force-dynamic';

