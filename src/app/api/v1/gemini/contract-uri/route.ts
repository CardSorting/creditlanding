import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { NFTMetadataService } from '@server/domains/gemini/services/nftMetadataService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

