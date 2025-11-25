import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { DropTransferService } from '@server/domains/drops/services/dropTransferService';

/**
 * GET /api/v1/drops/collection/:tokenId/transfers
 * Get transfer history (provenance) for a token
 */
export const GET = withErrorHandler(async (
  _request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const history = await DropTransferService.getTransferHistory(tokenId);
  return ApiResponseHelper.success(history, 'Transfer history retrieved');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

