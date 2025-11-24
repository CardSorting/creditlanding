import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { DropTransferService } from '../../../../../../../../../../server/src/domains/drops/services/dropTransferService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/drops/collection/:tokenId/transfers
 * Get transfer history (provenance) for a token
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;
  
  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const history = await DropTransferService.getTransferHistory(tokenId);
  return ApiResponseHelper.success(history, 'Transfer history retrieved');
});

export const config = apiRouteConfig.dynamic;

