import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { AvatarMarketplaceService } from '@server/domains/gemini/services/avatarMarketplaceService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

