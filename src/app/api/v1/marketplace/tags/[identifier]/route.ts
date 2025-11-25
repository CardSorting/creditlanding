import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { TagService } from '@server/domains/marketplace/services/tagService';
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
  void request;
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
  await requireAuth(request);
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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
