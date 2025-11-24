import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NFTMetadataService } from '../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import logger from '../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/contract-metadata
 * Get contract metadata (contractURI endpoint)
 * Returns raw JSON (EIP-1155 standard)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  logger.debug('Fetching contract metadata');

  const metadata = await NFTMetadataService.generateContractMetadata(baseUrl);

  // Return raw JSON (EIP-1155 standard) - not wrapped in ApiResponseHelper
  return NextResponse.json(metadata, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
});

export const config = apiRouteConfig.dynamic;

