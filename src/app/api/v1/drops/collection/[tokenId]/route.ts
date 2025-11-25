import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { DropOwnershipService } from '@server/domains/drops/services/dropOwnershipService';

/**
 * GET /api/v1/drops/collection/:tokenId
 * Get specific ownership token details
 */
export const GET = withErrorHandler(async (
  _request: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) => {
  const { tokenId } = await params;

  if (!tokenId) {
    throw new BadRequestError('Token ID is required');
  }

  const token = await DropOwnershipService.getOwnershipToken(tokenId);
  if (!token) {
    throw new BadRequestError('Ownership token not found');
  }

  return ApiResponseHelper.success(token, 'Ownership token retrieved');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

