import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { NFTMetadataService, MarketplaceFormat } from '../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import logger from '../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/metadata/:avatarId
 * Get ERC-721 metadata for an avatar (tokenURI endpoint)
 * Returns raw JSON (ERC-721 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;
  const queryParams = parseQueryParams(request);
  const marketplace = (queryParams.marketplace as MarketplaceFormat) || 'opensea';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  // Validate marketplace
  const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
  if (!validMarketplaces.includes(marketplace)) {
    throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
  }

  logger.debug('Fetching NFT metadata', {
    avatarId,
    marketplace,
  });

  const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, marketplace, baseUrl);

  // Return raw JSON (ERC-721 standard) - not wrapped in ApiResponseHelper
  return NextResponse.json(metadata, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
});

export const config = apiRouteConfig.dynamic;

