import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { getAuthenticatedUser, requireAuth } from '@/lib/api/auth';
import { parseQueryParams, validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ListingQueryService } from '@server/domains/marketplace/services/listingQueryService';
import { ListingService } from '@server/domains/marketplace/services/listingService';
import { PAGINATION } from '@server/domains/marketplace/constants';
import { marketplaceListingCreateSchema } from '@server/domains/marketplace/validators/marketplace';

/**
 * GET /api/v1/marketplace/listings
 * Get marketplace listings with optional filters
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await getAuthenticatedUser(request);
  const queryParams = parseQueryParams(request);
  
  const {
    status,
    sellerId,
    search,
    tags,
    minPrice,
    maxPrice,
    sortBy,
    sortOrder,
    limit,
    offset,
  } = queryParams;

  // Parse tags array (comma-separated or array)
  let tagsArray: string[] | undefined;
  if (tags) {
    if (Array.isArray(tags)) {
      tagsArray = tags as string[];
    } else if (typeof tags === 'string') {
      tagsArray = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
    }
  }

  // Use ListingQueryService for paginated results with metadata
  const result = await ListingQueryService.getListings({
    status: status as any,
    sellerId: sellerId as string | undefined,
    search: search as string | undefined,
    tags: tagsArray,
    minPrice: minPrice ? parseInt(minPrice as string, 10) : undefined,
    maxPrice: maxPrice ? parseInt(maxPrice as string, 10) : undefined,
    sortBy: sortBy as any,
    sortOrder: sortOrder as 'asc' | 'desc' | undefined,
    limit: limit ? parseInt(limit as string, 10) : PAGINATION.DEFAULT_LIMIT,
    offset: offset ? parseInt(offset as string, 10) : 0,
    buyerId: user?.id,
  });

  return ApiResponseHelper.success(result, 'Marketplace listings retrieved');
});

/**
 * POST /api/v1/marketplace/listings
 * Create a new marketplace listing
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  // Validate request body
  const validatedData = validateRequest(body, marketplaceListingCreateSchema) as {
    designSetId?: string;
    title: string;
    description?: string;
    priceCredits: number;
    sellerHandle?: string;
    stockLimit?: number;
    tags?: string[];
    isDrop?: boolean;
    dropStartTime?: string;
    dropEndTime?: string;
    dropTeaser?: string;
    collectionName?: string;
    rarity?: string;
    traits?: any;
    primaryVariantType?: string;
  };
  
  const {
    designSetId,
    title,
    description,
    priceCredits,
    sellerHandle,
    stockLimit,
    tags,
    isDrop,
    dropStartTime,
    dropEndTime,
    dropTeaser,
    collectionName,
    rarity,
    traits,
    primaryVariantType,
  } = validatedData;
  
  // If primaryVariantType is provided, add it as a special trait
  let finalTraits = traits || [];
  if (primaryVariantType && (primaryVariantType === 'alpha' || primaryVariantType === 'beta')) {
    // Remove existing _primary_variant trait if present
    finalTraits = finalTraits.filter((t: any) => t.trait_type !== '_primary_variant');
    // Add the new primary variant trait
    finalTraits.push({ trait_type: '_primary_variant', value: primaryVariantType });
  }
  
  const listing = await ListingService.createListing(user.id, {
    designSetId,
    title,
    description,
    priceCredits,
    sellerHandle,
    stockLimit: stockLimit !== undefined ? stockLimit : null,
    tags: tags as string[] | undefined,
    isDrop: isDrop === true,
    dropStartTime: dropStartTime ? new Date(dropStartTime) : undefined,
    dropEndTime: dropEndTime ? new Date(dropEndTime) : null,
    dropTeaser,
    collectionName,
    rarity,
    traits: finalTraits.length > 0 ? finalTraits : undefined,
  } as any);

  return ApiResponseHelper.created(listing, 'Listing created');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

