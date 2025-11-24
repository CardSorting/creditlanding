import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { NFTMetadataService } from '../../../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import logger from '../../../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/royalty/:avatarId
 * Get royalty information (EIP-2981 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;

  logger.debug('Fetching royalty information', { avatarId });

  const royaltyInfo = await NFTMetadataService.getRoyaltyInfo(avatarId);

  if (!royaltyInfo) {
    throw new NotFoundError(`Avatar with ID ${avatarId} not found`);
  }

  return ApiResponseHelper.success(
    {
      recipient: royaltyInfo.recipient,
      percentage: royaltyInfo.percentage,
      basisPoints: royaltyInfo.percentage, // EIP-2981 uses basis points
    },
    'Royalty information retrieved successfully'
  );
});

export const config = apiRouteConfig.dynamic;

