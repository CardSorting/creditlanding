import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropNFTMetadataService, MarketplaceFormat } from '../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/metadata/:tokenId
 * Get ERC-721 metadata for a drop token (tokenURI endpoint)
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

  const marketplace = (queryParams.marketplace as MarketplaceFormat) || 'opensea';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  // Validate marketplace
  const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
  if (!validMarketplaces.includes(marketplace)) {
    throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
  }

  const metadata = await DropNFTMetadataService.generateERC721Metadata(tokenId, marketplace, baseUrl);

  // Return raw JSON (ERC-721 standard)
  return NextResponse.json(metadata, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
});

export const config = apiRouteConfig.dynamic;

