import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { UserDesignService } from '@server/domains/designs/services/userDesignService';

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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

