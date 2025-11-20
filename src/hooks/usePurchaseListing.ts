import { useState } from 'react';
import { purchaseMarketplaceListing, MarketplaceListing } from '../services/marketplace';

export interface UsePurchaseListingReturn {
  purchaseTarget: string | null;
  purchaseListing: (listingId: string) => Promise<void>;
}

export function usePurchaseListing(
  onSuccess?: () => void
): UsePurchaseListingReturn {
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

