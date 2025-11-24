/**
 * Legacy hook - re-exports from useCardMarketplaceData for backward compatibility
 * @deprecated Use useCardMarketplaceData instead
 */

export {
  useCardMarketplaceData as useMarketplaceData,
  type UseCardMarketplaceDataReturn as UseMarketplaceDataReturn,
} from './useCardMarketplaceData';

export type { MarketplaceFilters } from '../services/marketplace/types';
export type { SearchMetadata } from '../services/marketplace/types';
