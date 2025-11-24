import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { UserDesignService } from '../../../../../../../../../../../../server/src/domains/designs/services/userDesignService';

/**
 * GET /api/v1/designs/my/:id
 * Get a specific design by ID (only if it belongs to the user)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  const design = await UserDesignService.getById(id, user.id);
  return ApiResponseHelper.success(design, 'Design retrieved successfully');
});

/**
 * DELETE /api/v1/designs/my/:id
 * Delete a user design
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  await UserDesignService.delete(id, user.id);
  return ApiResponseHelper.success({ success: true }, 'Design deleted successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

