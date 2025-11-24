/**
 * Purchase Card Listing Hook
 * 
 * Simplified React hook using MarketplaceContext.
 * Provides purchase operations with minimal boilerplate.
 * 
 * Industry Best Practices:
 * - Use centralized context for operations
 * - Minimal boilerplate
 * - Clear separation of concerns
 */

import { useCallback } from 'react';
import { useMarketplace } from '../contexts/MarketplaceContext';

export interface UsePurchaseCardListingReturn {
  purchaseTarget: string | null;
  purchaseListing: (listingId: string) => Promise<void>;
}

// Legacy export for backward compatibility
export type UsePurchaseListingReturn = UsePurchaseCardListingReturn;

export function usePurchaseCardListing(
  onSuccess?: () => void
): UsePurchaseCardListingReturn {
  const marketplace = useMarketplace();

  // Get purchase target from context
  const purchaseTarget = marketplace.purchaseTarget;

  const purchaseListing = useCallback(async (listingId: string) => {
    try {
      await marketplace.purchaseListing({ listingId });
      onSuccess?.();
    } catch (error) {
      throw error;
    }
  }, [marketplace.purchaseListing, onSuccess]);

  return {
    purchaseTarget,
    purchaseListing,
  };
}

// Legacy export for backward compatibility
export const usePurchaseListing = usePurchaseCardListing;
