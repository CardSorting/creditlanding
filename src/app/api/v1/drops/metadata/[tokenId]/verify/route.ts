import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { DropNFTMetadataService } from '../../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/metadata/:tokenId/verify
 * Verify drop token ownership
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const user = await requireAuth(request);
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  const isOwner = await DropNFTMetadataService.verifyOwnership(tokenId, userId);

  return ApiResponseHelper.success(
    {
      tokenId,
      userId,
      isOwner,
      verified: isOwner,
    },
    isOwner ? 'Ownership verified' : 'Ownership verification failed'
  );
});

export const config = apiRouteConfig.dynamic;

