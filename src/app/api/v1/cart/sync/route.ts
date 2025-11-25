import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';

/**
 * POST /api/v1/cart/sync
 * Sync cart items to backend
 * Note: Cart is primarily stored in localStorage, this endpoint provides backend sync capability
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  const { items } = body;
  
  // Validate items array
  if (!Array.isArray(items)) {
    return ApiResponseHelper.badRequest('Items must be an array');
  }
  
  // For now, just acknowledge the sync
  // In the future, this could store cart items in a database table
  return ApiResponseHelper.success(null, 'Cart synced successfully');
});

export const dynamic = 'force-dynamic';

