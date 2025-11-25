import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { DropNFTMetadataService } from '@server/domains/drops/services/dropNFTMetadataService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

