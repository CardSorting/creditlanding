import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { NotFoundError } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { NFTMetadataService } from '@server/domains/gemini/services/nftMetadataService';

/**
 * GET /api/v1/gemini/token-uri/:avatarId
 * Get token URI (ERC-721 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;
  const queryParams = parseQueryParams(request);
  const format = (queryParams.format as 'http' | 'ipfs' | 'arweave') || 'http';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  // Verify avatar exists
  const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, 'opensea', baseUrl);
  if (!metadata) {
    throw new NotFoundError(`Avatar with ID ${avatarId} not found`);
  }

  const tokenURI = NFTMetadataService.generateTokenURI(baseUrl, avatarId, format);

  return ApiResponseHelper.success(
    {
      tokenURI,
      format,
      avatarId,
    },
    'Token URI generated successfully'
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

