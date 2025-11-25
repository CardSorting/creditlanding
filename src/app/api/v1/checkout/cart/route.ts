import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { PurchaseService } from '@/lib/server/domains/marketplace/services/purchaseService';
import { SecondaryMarketplaceService } from '@/lib/server/domains/drops/services/secondaryMarketplaceService';
import { WalletService } from '@/lib/server/domains/credits/services/walletService';

interface CartCheckoutItem {
  id: string;
  type: string;
  listingId?: string;
  itemId?: string;
  priceCredits?: number;
  metadata?: {
    priceCredits?: number;
  };
}

interface CartCheckoutRequest {
  items: CartCheckoutItem[];
}

interface ProcessedItem {
  itemId: string;
  type: string;
  listingId?: string;
  result: unknown;
}

interface FailedItem {
  itemId: string;
  error: string;
}

/**
 * POST /api/v1/checkout/cart
 * Process multi-item cart checkout
 * 
 * Processes all items in the cart sequentially. Each item is processed independently,
 * so partial success is possible (some items succeed, others fail).
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json() as CartCheckoutRequest;
  
  // Validate request body
  if (!body || !Array.isArray(body.items) || body.items.length === 0) {
    return ApiResponseHelper.badRequest('Invalid cart checkout request. Items array is required.');
  }
  
  // Get wallet balance
  const walletSummary = await WalletService.getWalletSummary(user.id);
  const walletBalance = walletSummary.balance;
  
  // Calculate total cost
  const totalCost = body.items.reduce((sum: number, item: CartCheckoutItem) => {
    const price = item.priceCredits || item.metadata?.priceCredits || 0;
    return sum + price;
  }, 0);
  
  // Check sufficient balance
  if (walletBalance < totalCost) {
    return ApiResponseHelper.badRequest(
      `Insufficient credits. Required: ${totalCost}, Available: ${walletBalance}`
    );
  }
  
  // Process items sequentially
  const processedItems: ProcessedItem[] = [];
  const failedItems: FailedItem[] = [];
  
  for (const item of body.items) {
    try {
      const listingId = item.listingId || item.itemId;
      
      // Determine item type and process accordingly
      if (item.type === 'secondary_listing' && listingId) {
        // Secondary marketplace listing purchase
        const result = await SecondaryMarketplaceService.purchaseListing(
          listingId,
          user.id
        );
        processedItems.push({
          itemId: item.id,
          type: item.type,
          listingId,
          result: result.listing,
        });
      } else if ((item.type === 'marketplace_listing' || item.type === 'card_listing' || item.type === 'drop_listing') && listingId) {
        // Regular marketplace listing purchase
        const idempotencyKey = `cart_${user.id}_${item.id}_${Date.now()}`;
        const result = await PurchaseService.executePurchase(
          listingId,
          user.id,
          idempotencyKey
        );
        processedItems.push({
          itemId: item.id,
          type: item.type,
          listingId,
          result: result.purchase,
        });
      } else {
        failedItems.push({
          itemId: item.id,
          error: 'Unknown item type or missing listingId',
        });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process item';
      failedItems.push({
        itemId: item.id,
        error: errorMessage,
      });
    }
  }
  
  // Get updated wallet summary
  const updatedWallet = await WalletService.getWalletSummary(user.id);
  
  return ApiResponseHelper.success({
    success: failedItems.length === 0,
    processedItems,
    failedItems,
    totalProcessed: processedItems.length,
    totalFailed: failedItems.length,
    wallet: updatedWallet,
  }, failedItems.length === 0 
    ? 'All items processed successfully' 
    : `${processedItems.length} items processed, ${failedItems.length} failed`);
});

export const dynamic = 'force-dynamic';

