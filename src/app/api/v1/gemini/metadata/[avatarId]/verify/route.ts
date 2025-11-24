import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { NFTMetadataService } from '../../../../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import logger from '../../../../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/metadata/:avatarId/verify
 * Verify avatar ownership
 * Requires authentication
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const user = await requireAuth(request);
  const { avatarId } = await params;
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  logger.debug('Verifying avatar ownership', {
    avatarId,
    userId,
  });

  const isOwner = await NFTMetadataService.verifyOwnership(avatarId, userId);

  return ApiResponseHelper.success(
    {
      avatarId,
      userId,
      isOwner,
      verified: isOwner,
    },
    isOwner ? 'Ownership verified' : 'Ownership verification failed'
  );
});

export const config = apiRouteConfig.dynamic;

