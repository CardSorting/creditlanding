/**
 * Legacy hook - re-exports from useCardMarketplaceFilters for backward compatibility
 * @deprecated Use useCardMarketplaceFilters instead
 */

export {
  useCardMarketplaceFilters as useMarketplaceFilters,
  type UseCardMarketplaceFiltersReturn as UseMarketplaceFiltersReturn,
} from './useCardMarketplaceFilters';

export type { MarketplaceFilters } from '../services/marketplace/types';
export type { CardMarketplaceFilters } from './useCardMarketplaceFilters';
