import { Request, Response } from 'express';
import { ListingManagementService } from '../services/listingManagementService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';

/**
 * Controller for creator listing management operations
 * Handles: updating, deleting, and viewing creator's own listings
 */
export class ListingManagementController {
  /**
   * GET /api/v1/creators/listings
   * Get creator's listings with stats and analytics
   */
  static getMyListings = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const {
      status,
      includeDeleted,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const result = await ListingManagementService.getCreatorListings(req.user.id, {
      status: status as any,
      includeDeleted: includeDeleted === 'true',
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      sortBy: sortBy as any,
      sortOrder: sortOrder as any,
    });

    ApiResponseHelper.success(res, result, 'Creator listings retrieved successfully');
  });

  /**
   * GET /api/v1/creators/listings/:listingId
   * Get a single listing with stats for the creator
   */
  static getMyListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const listing = await ListingManagementService.getCreatorListing(listingId, req.user.id);

    ApiResponseHelper.success(res, listing, 'Listing retrieved successfully');
  });

  /**
   * PATCH /api/v1/creators/listings/:listingId
   * Update a listing owned by the creator
   */
  static updateListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const updates = req.body;

    const updatedListing = await ListingManagementService.updateListing(
      listingId,
      req.user.id,
      updates
    );

    ApiResponseHelper.success(res, updatedListing, 'Listing updated successfully');
  });

  /**
   * DELETE /api/v1/creators/listings/:listingId
   * Delete (soft delete) a listing owned by the creator
   */
  static deleteListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    await ListingManagementService.deleteListing(listingId, req.user.id);

    ApiResponseHelper.success(res, null, 'Listing deleted successfully', 204);
  });

  /**
   * POST /api/v1/creators/listings/bulk-update-status
   * Bulk update status for multiple listings (pause/resume)
   */
  static bulkUpdateStatus = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingIds, status } = req.body;

    const result = await ListingManagementService.bulkUpdateStatus(
      req.user.id,
      listingIds,
      status
    );

    ApiResponseHelper.success(res, result, 'Listing statuses updated successfully');
  });
}

