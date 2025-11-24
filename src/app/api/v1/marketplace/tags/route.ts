import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth, getAuthenticatedUser } from '@/lib/api/auth';
import { parseQueryParams, validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { TagService } from '../../../../../../../../server/src/domains/marketplace/services/tagService';
import { z } from 'zod';

const createTagSchema = z.object({
  name: z.string().min(1, 'Tag name is required'),
  displayName: z.string().optional(),
  category: z.string().optional(),
});

/**
 * GET /api/v1/marketplace/tags
 * Get all tags with optional filtering
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const {
    category,
    search,
    limit,
    sortBy,
    sortOrder,
  } = queryParams;

  const tags = await TagService.getTags({
    category: category as string | undefined,
    search: search as string | undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    sortBy: sortBy as 'name' | 'usage_count' | 'created_at' | undefined,
    sortOrder: sortOrder as 'asc' | 'desc' | undefined,
  });

  return ApiResponseHelper.success(tags, 'Tags retrieved successfully');
});

/**
 * POST /api/v1/marketplace/tags
 * Create a new tag (admin/creator operation)
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  const { name, displayName, category } = validateRequest(body, createTagSchema);
  
  const tag = await TagService.createOrGetTag(name, displayName, category);
  
  return ApiResponseHelper.created(tag, 'Tag created successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

