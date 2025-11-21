/**
 * Result Mapping Utilities
 * Transform database results to domain models
 */

import type { MarketplaceListingWithDesigns, ListingDesignPreview } from '../types';
import { parseTraits } from './database';

/**
 * Map database row to MarketplaceListingWithDesigns
 */
export function mapListingWithDesigns(row: any): MarketplaceListingWithDesigns {
  return {
    ...row,
    designs: (row.designs || []).map(mapDesignPreview),
    tags: row.tags || [],
    dropInfo: row.dropInfo || undefined,
  };
}

/**
 * Map database row to ListingDesignPreview
 */
export function mapDesignPreview(row: any): ListingDesignPreview {
  return {
    id: row.id,
    name: row.name,
    variant_type: row.variant_type,
    image_data_url: row.image_data_url,
  };
}

/**
 * Map drop traits from database
 */
export function mapDropTraits(traitsJson: any): Array<{ trait_type: string; value: string }> {
  return parseTraits(traitsJson);
}

/**
 * Map listing status
 */
export function mapListingStatus(status: string): string {
  return status || 'active';
}

