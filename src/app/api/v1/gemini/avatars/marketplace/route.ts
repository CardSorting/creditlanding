import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { AvatarMarketplaceService } from '../../../../../../../../server/src/domains/gemini/services/avatarMarketplaceService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/marketplace
 * Get avatar marketplace listings
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  
  const status = queryParams.status as any;
  const sellerId = queryParams.sellerId as string | undefined;
  const minPrice = queryParams.minPrice ? parseInt(queryParams.minPrice as string, 10) : undefined;
  const maxPrice = queryParams.maxPrice ? parseInt(queryParams.maxPrice as string, 10) : undefined;
  const search = queryParams.search as string | undefined;
  const sortBy = (queryParams.sortBy as any) || 'created';
  const sortOrder = (queryParams.sortOrder as 'asc' | 'desc') || 'desc';
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 20;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : 0;
  const attributionType = queryParams.attributionType 
    ? (queryParams.attributionType as string).split(',').filter(Boolean)
    : undefined;
  const originalCreatorOnly = queryParams.originalCreatorOnly === 'true';

  if (limit > 100) {
    throw new BadRequestError('Maximum limit is 100');
  }

  const result = await AvatarMarketplaceService.getListings({
    status,
    sellerId,
    minPrice,
    maxPrice,
    search,
    sortBy,
    sortOrder,
    limit,
    offset,
    attributionType: attributionType && attributionType.length > 0 ? attributionType : undefined,
    originalCreatorOnly: originalCreatorOnly || undefined,
  });

  return ApiResponseHelper.success(result, 'Avatar listings retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

