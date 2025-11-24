import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { DropNFTMetadataService } from '../../../../../../../../../../server/src/domains/drops/services/dropNFTMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/contract-metadata/:listingId
 * Get contract metadata (contractURI endpoint)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const { listingId } = await params;
  
  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
  const metadata = await DropNFTMetadataService.generateContractMetadata(listingId, baseUrl);

  // Return raw JSON (EIP-1155 standard)
  return NextResponse.json(metadata, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
});

export const config = apiRouteConfig.dynamic;

