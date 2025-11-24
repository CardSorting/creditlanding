import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { AvatarMarketplaceService } from '../../../../../../../../../../server/src/domains/gemini/services/avatarMarketplaceService';
import { apiRouteConfig } from '@/lib/api/route-config';

const purchaseListingSchema = z.object({
  idempotencyKey: z.string().uuid().optional(),
}).optional();

/**
 * POST /api/v1/gemini/avatars/listings/:listingId/purchase
 * Purchase an avatar listing
 * Requires authentication
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found');
  }

  let idempotencyKey: string | undefined;
  try {
    const body = await request.json();
    if (body) {
      const validated = validateRequest(body, purchaseListingSchema);
      idempotencyKey = validated?.idempotencyKey;
    }
  } catch {
    // Body is optional, continue without it
  }

  const result = await AvatarMarketplaceService.purchaseListing(
    listingId,
    userId,
    idempotencyKey
  );

  return ApiResponseHelper.success(result, 'Avatar purchased successfully');
});

export const config = apiRouteConfig.dynamic;

