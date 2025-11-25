import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { CreditOperations } from '@/lib/server/domains/credits/services/creditOperations';
import { WalletService } from '@/lib/server/domains/credits/services/walletService';

/**
 * POST /api/v1/marketplace/refunds
 * Create a refund transaction
 * 
 * Used for transaction compensation/rollback in saga pattern
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  const { transaction_id, amount, description, to_user_id, listing_id } = body;
  
  // Validate request
  if (!transaction_id || !amount || typeof amount !== 'number' || amount <= 0) {
    return ApiResponseHelper.badRequest('Valid transaction_id and amount are required');
  }
  
  if (!to_user_id) {
    return ApiResponseHelper.badRequest('to_user_id is required');
  }
  
  // Process refund
  const refundResult = await CreditOperations.processRefund({
    fromUserId: user.id,
    toUserId: to_user_id,
    amount,
    originalTransactionId: transaction_id,
    listingId: listing_id,
    description: description || `Refund for transaction ${transaction_id}`,
  });
  
  // Get updated wallet summary
  const walletSummary = await WalletService.getWalletSummary(user.id);
  
  return ApiResponseHelper.success({
    refund: {
      fromTransactionId: refundResult.fromTransactionId,
      toTransactionId: refundResult.toTransactionId,
      amount,
    },
    wallet: walletSummary,
  }, 'Refund processed successfully');
});

export const dynamic = 'force-dynamic';

