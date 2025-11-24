import { Request, Response } from 'express';
import { UserDesignService } from '../services/userDesignService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError, BadRequestError } from '../../../shared/errors';

export class UserDesignController {
  /**
   * POST /api/designs/my
   * Create a new user design
   */
  static create = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { name, imageDataUrl, variantType, designSetId, baseTemplateUrl, overlayImageUrl, prompt } = req.body;

    if (!name || !imageDataUrl || !variantType || !designSetId) {
      throw new BadRequestError('Name, imageDataUrl, variantType, and designSetId are required');
    }

    if (!['alpha', 'beta'].includes(variantType)) {
      throw new BadRequestError('Variant type must be "alpha" or "beta"');
    }

    const design = await UserDesignService.create(req.user.id, {
      name,
      imageDataUrl,
      variantType,
      designSetId,
      baseTemplateUrl,
      overlayImageUrl,
      prompt,
    });

    ApiResponseHelper.success(res, design, 'Design created successfully', 201);
  });

  /**
   * GET /api/designs/my
   * Get current user's designs
   */
  static getMyDesigns = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const variantType = req.query.variantType as 'alpha' | 'beta' | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

    if (variantType && !['alpha', 'beta'].includes(variantType)) {
      throw new BadRequestError('Invalid variant type');
    }

    const result = await UserDesignService.getUserDesigns({
      userId: req.user.id,
      variantType,
      limit,
      offset,
    });

    ApiResponseHelper.success(res, result, 'User designs retrieved successfully');
  });

  /**
   * GET /api/designs/my/stats
   * Get current user's design statistics
   */
  static getMyStats = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const stats = await UserDesignService.getUserStats(req.user.id);
    ApiResponseHelper.success(res, stats, 'User design statistics retrieved successfully');
  });

  /**
   * GET /api/designs/my/:id
   * Get a specific design by ID (only if it belongs to the user)
   */
  static getById = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { id } = req.params;
    const design = await UserDesignService.getById(id, req.user.id);

    ApiResponseHelper.success(res, design, 'Design retrieved successfully');
  });

  /**
   * DELETE /api/designs/my/:id
   * Delete a user design
   */
  static delete = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { id } = req.params;
    await UserDesignService.delete(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Design deleted successfully');
  });

  /**
   * GET /api/designs/my/purchased
   * Get current user's purchased designs with seller metadata
   */
  static getPurchasedDesigns = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const variantType = req.query.variantType as 'alpha' | 'beta' | undefined;

    if (variantType && !['alpha', 'beta'].includes(variantType)) {
      throw new BadRequestError('Invalid variant type');
    }

    const purchasedDesigns = await UserDesignService.getPurchasedDesigns(
      req.user.id,
      variantType
    );

    ApiResponseHelper.success(res, purchasedDesigns, 'Purchased designs retrieved successfully');
  });
}

