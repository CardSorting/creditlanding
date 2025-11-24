import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { NFTMetadataService, MarketplaceFormat } from '../../../../../../../../../../../server/src/domains/gemini/services/nftMetadataService';
import logger from '../../../../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

const convertMetadataSchema = z.object({
  marketplace: z.enum(['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora']),
});

/**
 * POST /api/v1/gemini/metadata/:avatarId/convert
 * Convert metadata to different marketplace format
 * Requires authentication
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  await requireAuth(request);
  const { avatarId } = await params;
  
  const body = await request.json();
  const validated = validateRequest(body, convertMetadataSchema);
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  logger.debug('Converting metadata format', {
    avatarId,
    marketplace: validated.marketplace,
  });

  const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, validated.marketplace, baseUrl);

  return ApiResponseHelper.success(
    {
      metadata,
      marketplace: validated.marketplace,
      avatarId,
    },
    `Metadata converted to ${validated.marketplace} format successfully`
  );
});

export const config = apiRouteConfig.dynamic;

