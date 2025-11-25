import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { SavedAddressService } from '@server/domains/orders/services/savedAddressService';

/**
 * GET /api/v1/addresses/default
 * Get default address for the current user
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const address = await SavedAddressService.getDefaultAddress(user.id);
  return ApiResponseHelper.success(address, 'Default address retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

