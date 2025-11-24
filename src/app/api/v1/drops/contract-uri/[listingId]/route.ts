import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { DropNFTMetadataService } from '../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/contract-uri/:listingId
 * Get contract URI (EIP-1155 standard)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  const queryParams = parseQueryParams(request);
  
  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const format = (queryParams.format as 'http' | 'ipfs' | 'arweave') || 'http';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  const contractURI = DropNFTMetadataService.generateContractURI(baseUrl, listingId, format);

  return ApiResponseHelper.success(
    {
      contractURI,
      format,
      listingId,
    },
    'Contract URI generated successfully'
  );
});

export const config = apiRouteConfig.dynamic;

