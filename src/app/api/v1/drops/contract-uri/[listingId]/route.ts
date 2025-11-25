import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { DropNFTMetadataService } from '@server/domains/drops/services/dropNFTMetadataService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

