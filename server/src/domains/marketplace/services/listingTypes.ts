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
}

