import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { TagService } from '../../../../../../../../../../server/src/domains/marketplace/services/tagService';
import { z } from 'zod';

const updateTagSchema = z.object({
  displayName: z.string().optional(),
  category: z.string().nullable().optional(),
});

/**
 * GET /api/v1/marketplace/tags/:identifier
 * Get a single tag by ID or name
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ identifier: string }> }
) => {
  const { identifier } = await params;
  const tag = await TagService.getTag(identifier);

  if (!tag) {
    return ApiResponseHelper.notFound('Tag not found');
  }

  return ApiResponseHelper.success(tag, 'Tag retrieved successfully');
});

/**
 * PATCH /api/v1/marketplace/tags/:tagId
 * Update tag display name or category
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ identifier: string }> }
) => {
  const user = await requireAuth(request);
  const { identifier: tagId } = await params;
  const body = await request.json();
  
  const { displayName, category } = validateRequest(body, updateTagSchema);
  
  const updatedTag = await TagService.updateTag(tagId, {
    displayName,
    category: category === null ? null : category,
  });

  return ApiResponseHelper.success(updatedTag, 'Tag updated successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

