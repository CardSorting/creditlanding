import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { ListingManagementService } from '../../../../../../../../../../../../server/src/domains/creators/services/listingManagementService';
import { updateListingSchema } from '../../../../../../../../../../../../server/src/domains/creators/validators/listingManagement';

/**
 * GET /api/v1/creators/listings/:listingId
 * Get a single listing with stats for the creator
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  const listing = await ListingManagementService.getCreatorListing(listingId, user.id);
  return ApiResponseHelper.success(listing, 'Listing retrieved successfully');
});

/**
 * PATCH /api/v1/creators/listings/:listingId
 * Update a listing owned by the creator
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  const body = await request.json();
  
  const updates = validateRequest(body, updateListingSchema);
  const updatedListing = await ListingManagementService.updateListing(
    listingId,
    user.id,
    updates
  );

  return ApiResponseHelper.success(updatedListing, 'Listing updated successfully');
});

/**
 * DELETE /api/v1/creators/listings/:listingId
 * Delete (soft delete) a listing owned by the creator
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  await ListingManagementService.deleteListing(listingId, user.id);
  return ApiResponseHelper.noContent();
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

