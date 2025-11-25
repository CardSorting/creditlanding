import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { WalletService } from '@server/domains/marketplace/services/walletService';

/**
 * GET /api/v1/marketplace/seller/wallet
 * Get seller wallet information
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const wallet = await WalletService.getWallet(user.id);
  return ApiResponseHelper.success(wallet, 'Wallet retrieved');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

