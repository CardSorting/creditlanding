import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { DropNFTMetadataService } from '../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/royalty/:tokenId
 * Get royalty information (EIP-2981 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new Error('Token ID is required');
  }

  const royaltyInfo = await DropNFTMetadataService.getRoyaltyInfo(tokenId);

  if (!royaltyInfo) {
    throw new NotFoundError(`Drop token with ID ${tokenId} not found`);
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

