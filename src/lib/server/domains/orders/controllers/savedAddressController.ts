/**
 * Saved Address Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { SavedAddressService, CreateSavedAddressInput, UpdateSavedAddressInput } from '../services/savedAddressService';
import { BadRequestError } from '../../../shared/errors';
import { z } from 'zod';

const createAddressSchema = z.object({
  label: z.string().max(100).optional(),
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
  addressLine1: z.string().min(1).max(255),
  addressLine2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  postalCode: z.string().min(1).max(20),
  country: z.string().max(100).default('US'),
  phone: z.string().max(20).optional(),
  isDefault: z.boolean().optional(),
});

const updateAddressSchema = createAddressSchema.partial();

export class SavedAddressController {
  /**
   * GET /api/v1/addresses
   * Get all saved addresses for the current user
   */
  static getAddresses = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const addresses = await SavedAddressService.getAddresses(req.user.userId);
    return ApiResponseHelper.success(res, addresses, 'Saved addresses retrieved successfully');
  });

  /**
   * GET /api/v1/addresses/:id
   * Get a saved address by ID
   */
  static getAddress = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Address ID is required');
    }

    const address = await SavedAddressService.getAddress(id, req.user.userId);
    return ApiResponseHelper.success(res, address, 'Saved address retrieved successfully');
  });

  /**
   * POST /api/v1/addresses
   * Create a new saved address
   */
  static createAddress = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const validated = createAddressSchema.parse(req.body);
    const address = await SavedAddressService.createAddress(req.user.userId, validated);
    return ApiResponseHelper.created(res, address, 'Saved address created successfully');
  });

  /**
   * PATCH /api/v1/addresses/:id
   * Update a saved address
   */
  static updateAddress = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Address ID is required');
    }

    const validated = updateAddressSchema.parse(req.body);
    const address = await SavedAddressService.updateAddress(id, req.user.userId, validated);
    return ApiResponseHelper.success(res, address, 'Saved address updated successfully');
  });

  /**
   * DELETE /api/v1/addresses/:id
   * Delete a saved address
   */
  static deleteAddress = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Address ID is required');
    }

    await SavedAddressService.deleteAddress(id, req.user.userId);
    return ApiResponseHelper.success(res, null, 'Saved address deleted successfully');
  });

  /**
   * GET /api/v1/addresses/default
   * Get default address for the current user
   */
  static getDefaultAddress = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const address = await SavedAddressService.getDefaultAddress(req.user.userId);
    return ApiResponseHelper.success(res, address, 'Default address retrieved successfully');
  });
}

