/**
 * Legacy hook - re-exports from useCardMarketplaceData for backward compatibility
 * @deprecated Use useCardMarketplaceData instead
 */

export {
  useCardMarketplaceData as useMarketplaceData,
  type CardMarketplaceFilters as MarketplaceFilters,
  type UseCardMarketplaceDataReturn as UseMarketplaceDataReturn,
  type SearchMetadata,
} from './useCardMarketplaceData';
