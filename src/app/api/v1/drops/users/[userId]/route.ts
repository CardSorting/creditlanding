import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError, NotFoundError } from '@/lib/api/error-handler';
import { DropUserLookupService } from '../../../../../../../../../../server/src/domains/drops/services/dropUserLookupService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/users/:userId
 * Lookup user by ID (validate recipient exists)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) => {
  await requireAuth(request);
  const { userId } = await params;

  if (!userId) {
    throw new BadRequestError('User ID is required');
  }

  const user = await DropUserLookupService.lookupUserById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  return ApiResponseHelper.success(user, 'User found');
});

export const config = apiRouteConfig.dynamic;

