import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError, NotFoundError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropNFTMetadataService } from '../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/token-uri/:tokenId
 * Get token URI (ERC-721 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  const queryParams = parseQueryParams(request);
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const format = (queryParams.format as 'http' | 'ipfs' | 'arweave') || 'http';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  // Verify token exists
  const metadata = await DropNFTMetadataService.generateERC721Metadata(tokenId, 'opensea', baseUrl);
  if (!metadata) {
    throw new NotFoundError(`Drop token with ID ${tokenId} not found`);
  }

  const tokenURI = DropNFTMetadataService.generateTokenURI(baseUrl, tokenId, format);

  return ApiResponseHelper.success(
    {
      tokenURI,
      format,
      tokenId,
    },
    'Token URI generated successfully'
  );
});

export const config = apiRouteConfig.dynamic;

