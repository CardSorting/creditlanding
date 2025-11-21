/**
 * Shared types for marketplace listing services
 */

export type ListingStatus = 'active' | 'paused' | 'sold_out';

export interface MarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: ListingStatus;
  total_sales: number;
  stock_limit?: number | null;
  stock_available?: number | null;
  is_drop?: boolean;
  drop_start_time?: Date | null;
  drop_end_time?: Date | null;
  drop_status?: 'upcoming' | 'live' | 'ended' | null;
  drop_teaser?: string | null;
  // NFT-style metadata (drops only)
  drop_collection_name?: string | null;
  drop_rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  drop_traits?: any | null; // JSONB array of {trait_type, value} objects
  created_at: Date;
  updated_at: Date;
}

export interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

export interface Tag {
  id: string;
  name: string;
  displayName: string;
  category?: string | null;
  usageCount: number;
  created_at: Date;
}

export interface MarketplaceListingWithDesigns extends MarketplaceListing {
  designs: ListingDesignPreview[];
  purchased?: boolean;
  tags?: Tag[];
  dropInfo?: {
    isDrop: boolean;
    dropStartTime?: Date | null;
    dropEndTime?: Date | null;
    dropStatus?: 'upcoming' | 'live' | 'ended' | null;
    dropTeaser?: string | null;
    stockLimit?: number | null;
    stockAvailable?: number | null;
    timeUntilStart?: number | null;
    timeUntilEnd?: number | null;
    isLive: boolean;
    canPurchase: boolean;
    // NFT-style metadata
    collectionName?: string | null;
    rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
    traits?: Array<{ trait_type: string; value: string }> | null;
  };
}

