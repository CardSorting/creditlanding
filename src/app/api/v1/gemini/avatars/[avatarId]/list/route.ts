import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { AvatarMarketplaceService } from '../../../../../../../../../../server/src/domains/gemini/services/avatarMarketplaceService';
import { apiRouteConfig } from '@/lib/api/route-config';

const createListingSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(255, 'Title must be less than 255 characters'),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
  priceCredits: z.number().int().min(10, 'Price must be at least 10 credits').max(100000, 'Price must be less than 100000 credits'),
  sellerHandle: z.string().max(255, 'Seller handle must be less than 255 characters').optional(),
});

/**
 * POST /api/v1/gemini/avatars/:avatarId/list
 * Create a listing for an avatar
 * Requires authentication
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const user = await requireAuth(request);
  const { avatarId } = await params;
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found');
  }

  const body = await request.json();
  const validated = validateRequest(body, createListingSchema);

  const listing = await AvatarMarketplaceService.createListing(userId, {
    avatarId,
    title: validated.title,
    description: validated.description,
    priceCredits: validated.priceCredits,
    sellerHandle: validated.sellerHandle,
  });

  return ApiResponseHelper.created(listing, 'Avatar listed successfully');
});

export const config = apiRouteConfig.dynamic;

