import { Request, Response } from 'express';
import { TagService } from '../services/tagService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { PAGINATION } from '../constants';
import { UnauthorizedError } from '../../../shared/errors';

/**
 * Controller for marketplace tag operations
 * Handles: tag browsing, search, and management
 */
export class TagController {
  /**
   * GET /api/v1/marketplace/tags
   * Get all tags with optional filtering
   */
  static getTags = asyncHandler(async (req: Request, res: Response) => {
    const {
      category,
      search,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const tags = await TagService.getTags({
      category: category as string | undefined,
      search: search as string | undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      sortBy: sortBy as 'name' | 'usage_count' | 'created_at' | undefined,
      sortOrder: sortOrder as 'asc' | 'desc' | undefined,
    });

    ApiResponseHelper.success(res, tags, 'Tags retrieved successfully');
  });

  /**
   * GET /api/v1/marketplace/tags/popular
   * Get popular tags (most used)
   */
  static getPopularTags = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || PAGINATION.TAG_LIMIT;
    const tags = await TagService.getPopularTags(limit);

    ApiResponseHelper.success(res, tags, 'Popular tags retrieved successfully');
  });

  /**
   * GET /api/v1/marketplace/tags/:identifier
   * Get a single tag by ID or name
   */
  static getTag = asyncHandler(async (req: Request, res: Response) => {
    const { identifier } = req.params;
    const tag = await TagService.getTag(identifier);

    if (!tag) {
      return ApiResponseHelper.notFound(res, 'Tag not found');
    }

    return ApiResponseHelper.success(res, tag, 'Tag retrieved successfully');
  });

  /**
   * POST /api/v1/marketplace/tags
   * Create a new tag (admin/creator operation)
   */
  static createTag = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { name, displayName, category } = req.body;

    if (!name) {
      return ApiResponseHelper.badRequest(res, 'Tag name is required');
    }

    const tag = await TagService.createOrGetTag(name, displayName, category);

    return ApiResponseHelper.success(res, tag, 'Tag created successfully', 201);
  });

  /**
   * PATCH /api/v1/marketplace/tags/:tagId
   * Update tag display name or category
   */
  static updateTag = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { tagId } = req.params;
    const { displayName, category } = req.body;

    const updatedTag = await TagService.updateTag(tagId, {
      displayName,
      category: category === null ? null : category,
    });

    ApiResponseHelper.success(res, updatedTag, 'Tag updated successfully');
  });
}

