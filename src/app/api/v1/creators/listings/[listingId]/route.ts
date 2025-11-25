import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { ListingManagementService } from '@server/domains/creators/services/listingManagementService';
import { updateListingSchema } from '@server/domains/creators/validators/listingManagement';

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
  
  const validated = validateRequest(body, updateListingSchema);
  // Convert null to undefined for description to match service signature
  const updates = {
    ...validated,
    description: validated.description ?? undefined,
  };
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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

