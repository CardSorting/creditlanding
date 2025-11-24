import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { MarketplaceTransactionCoordinator } from '../../../../../../../../server/src/domains/marketplace/services/transactionCoordinator';
import { marketplacePurchaseBodySchema } from '../../../../../../../../server/src/domains/marketplace/validators/marketplace';
import { listingIdParamSchema } from '../../../../../../../../server/src/shared/validators';

/**
 * POST /api/v1/marketplace/listings/:listingId/purchase
 * Purchase a marketplace listing
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  // Validate listingId param
  validateRequest({ listingId }, listingIdParamSchema);
  
  const body = await request.json().catch(() => ({}));
  const { idempotencyKey } = validateRequest(body, marketplacePurchaseBodySchema);
  
  // Extract request metadata for fraud detection and rate limiting
  const ipAddress = request.ip || 
    request.headers.get('x-forwarded-for')?.split(',')[0] || 
    request.headers.get('x-real-ip') || 
    undefined;
  const userAgent = request.headers.get('user-agent') || undefined;
  
  // Use centralized transaction coordinator with enhanced features
  const result = await MarketplaceTransactionCoordinator.executePurchase(
    listingId,
    user.id,
    idempotencyKey,
    {
      ipAddress,
      deviceFingerprint: userAgent, // Simplified - could use actual fingerprinting
    }
  );
  
  return ApiResponseHelper.success(result, 'Purchase completed');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

