import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DropOwnershipService } from '@server/domains/drops/services/dropOwnershipService';

/**
 * GET /api/v1/drops/collection
 * Get user's drop collection (NFT-style wallet view)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 50;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : 0;
  const collectionName = queryParams.collectionName as string | undefined;
  const rarity = queryParams.rarity as 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | undefined;
  const listingId = queryParams.listingId as string | undefined;
  
  const collection = await DropOwnershipService.getUserCollection(user.id, {
    limit,
    offset,
    collectionName,
    rarity,
    listingId,
  });

  return ApiResponseHelper.success(collection, 'Collection retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

