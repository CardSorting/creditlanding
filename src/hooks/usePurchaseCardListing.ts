import { useState } from 'react';
import { purchaseMarketplaceListing } from '../services/cardMarketplace';

export interface UsePurchaseCardListingReturn {
  purchaseTarget: string | null;
  purchaseListing: (listingId: string) => Promise<void>;
}

// Legacy export for backward compatibility
export type UsePurchaseListingReturn = UsePurchaseCardListingReturn;

export function usePurchaseCardListing(
  onSuccess?: () => void
): UsePurchaseCardListingReturn {
  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null);

  const purchaseListing = async (listingId: string) => {
    try {
      setPurchaseTarget(listingId);
      await purchaseMarketplaceListing(listingId);
      onSuccess?.();
    } finally {
      setPurchaseTarget(null);
    }
  };

  return {
    purchaseTarget,
    purchaseListing,
  };
}

// Legacy export for backward compatibility
export const usePurchaseListing = usePurchaseCardListing;

