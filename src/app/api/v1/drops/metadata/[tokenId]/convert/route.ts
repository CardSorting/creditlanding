import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { DropNFTMetadataService } from '@server/domains/drops/services/dropNFTMetadataService';

const convertMetadataSchema = z.object({
  marketplace: z.enum(['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora']),
});

/**
 * POST /api/v1/drops/metadata/:tokenId/convert
 * Convert metadata to different marketplace format
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  await requireAuth(request);
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, convertMetadataSchema);
  
  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
  const metadata = await DropNFTMetadataService.generateERC721Metadata(
    tokenId,
    validated.marketplace,
    baseUrl
  );

  return ApiResponseHelper.success(
    {
      metadata,
      marketplace: validated.marketplace,
      tokenId,
    },
    `Metadata converted to ${validated.marketplace} format successfully`
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

