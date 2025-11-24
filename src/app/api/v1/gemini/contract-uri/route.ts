import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { NFTMetadataService } from '../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/contract-uri
 * Get contract URI (EIP-1155 standard)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const format = (queryParams.format as 'http' | 'ipfs' | 'arweave') || 'http';
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  const contractURI = NFTMetadataService.generateContractURI(baseUrl, format);

  return ApiResponseHelper.success(
    {
      contractURI,
      format,
    },
    'Contract URI generated successfully'
  );
});

export const config = apiRouteConfig.dynamic;

