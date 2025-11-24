/**
 * Drops Query Builder
 * 
 * Centralized query builder for drops API calls.
 * Reduces boilerplate and ensures consistent query parameter handling.
 * 
 * Industry Best Practices:
 * - DRY principles (no repeated query building logic)
 * - Type-safe query parameters
 * - Consistent URL encoding
 * - Easy to extend and maintain
 */

// ============================================
// Query Parameter Types
// ============================================

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface DropsQueryParams extends PaginationParams {
  status?: 'upcoming' | 'live' | 'ended' | 'all';
  sellerId?: string;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  listingId?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CollectionQueryParams extends PaginationParams {
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  listingId?: string;
}

export interface TransferHistoryQueryParams extends PaginationParams {
  direction?: 'sent' | 'received' | 'all';
}

export interface ActivityQueryParams extends PaginationParams {
  activityType?: 'mint' | 'transfer' | 'list' | 'sale' | 'cancel' | 'offer';
}

export interface SecondaryListingsQueryParams extends PaginationParams {
  listingId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}

// ============================================
// Query Builder
// ============================================

class DropsQueryBuilder {
  private params: URLSearchParams;

  constructor() {
    this.params = new URLSearchParams();
  }

  /**
   * Add pagination parameters
   */
  pagination(limit?: number, offset?: number): this {
    if (limit !== undefined) {
      this.params.append('limit', limit.toString());
    }
    if (offset !== undefined) {
      this.params.append('offset', offset.toString());
    }
    return this;
  }

  /**
   * Add status filter
   */
  status(status?: 'upcoming' | 'live' | 'ended' | 'all'): this {
    if (status && status !== 'all') {
      this.params.append('status', status);
    }
    return this;
  }

  /**
   * Add seller ID filter
   */
  sellerId(sellerId?: string): this {
    if (sellerId) {
      this.params.append('sellerId', sellerId);
    }
    return this;
  }

  /**
   * Add collection name filter
   */
  collectionName(collectionName?: string): this {
    if (collectionName) {
      this.params.append('collectionName', collectionName);
    }
    return this;
  }

  /**
   * Add rarity filter
   */
  rarity(rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'): this {
    if (rarity) {
      this.params.append('rarity', rarity);
    }
    return this;
  }

  /**
   * Add listing ID filter
   */
  listingId(listingId?: string): this {
    if (listingId) {
      this.params.append('listingId', listingId);
    }
    return this;
  }

  /**
   * Add price range filters
   */
  priceRange(minPrice?: number, maxPrice?: number): this {
    if (minPrice !== undefined) {
      this.params.append('minPrice', minPrice.toString());
    }
    if (maxPrice !== undefined) {
      this.params.append('maxPrice', maxPrice.toString());
    }
    return this;
  }

  /**
   * Add direction filter (for transfers)
   */
  direction(direction?: 'sent' | 'received' | 'all'): this {
    if (direction && direction !== 'all') {
      this.params.append('direction', direction);
    }
    return this;
  }

  /**
   * Add activity type filter
   */
  activityType(activityType?: 'mint' | 'transfer' | 'list' | 'sale' | 'cancel' | 'offer'): this {
    if (activityType) {
      this.params.append('activityType', activityType);
    }
    return this;
  }

  /**
   * Add search query
   */
  search(query: string): this {
    if (query) {
      this.params.append('q', query);
    }
    return this;
  }

  /**
   * Add marketplace format
   */
  marketplace(marketplace: string): this {
    this.params.append('marketplace', marketplace);
    return this;
  }

  /**
   * Add custom parameter
   */
  param(key: string, value: string | number | boolean): this {
    this.params.append(key, String(value));
    return this;
  }

  /**
   * Build query string
   */
  build(): string {
    const queryString = this.params.toString();
    return queryString ? `?${queryString}` : '';
  }

  /**
   * Get URLSearchParams for advanced use cases
   */
  getParams(): URLSearchParams {
    return new URLSearchParams(this.params);
  }

  /**
   * Reset builder
   */
  reset(): this {
    this.params = new URLSearchParams();
    return this;
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a new query builder
 */
export function createQueryBuilder(): DropsQueryBuilder {
  return new DropsQueryBuilder();
}

/**
 * Build drops query from parameters
 */
export function buildDropsQuery(params?: DropsQueryParams): string {
  const builder = createQueryBuilder();
  
  if (!params) {
    return builder.build();
  }

  return builder
    .pagination(params.limit, params.offset)
    .status(params.status)
    .sellerId(params.sellerId)
    .collectionName(params.collectionName)
    .rarity(params.rarity)
    .listingId(params.listingId)
    .priceRange(params.minPrice, params.maxPrice)
    .build();
}

/**
 * Build collection query from parameters
 */
export function buildCollectionQuery(params?: CollectionQueryParams): string {
  const builder = createQueryBuilder();
  
  if (!params) {
    return builder.build();
  }

  return builder
    .pagination(params.limit, params.offset)
    .collectionName(params.collectionName)
    .rarity(params.rarity)
    .listingId(params.listingId)
    .build();
}

/**
 * Build transfer history query from parameters
 */
export function buildTransferHistoryQuery(params?: TransferHistoryQueryParams): string {
  const builder = createQueryBuilder();
  
  if (!params) {
    return builder.build();
  }

  return builder
    .pagination(params.limit, params.offset)
    .direction(params.direction)
    .build();
}

/**
 * Build activity query from parameters
 */
export function buildActivityQuery(params?: ActivityQueryParams): string {
  const builder = createQueryBuilder();
  
  if (!params) {
    return builder.build();
  }

  return builder
    .pagination(params.limit, params.offset)
    .activityType(params.activityType)
    .build();
}

/**
 * Build secondary listings query from parameters
 */
export function buildSecondaryListingsQuery(params?: SecondaryListingsQueryParams): string {
  const builder = createQueryBuilder();
  
  if (!params) {
    return builder.build();
  }

  return builder
    .pagination(params.limit, params.offset)
    .listingId(params.listingId)
    .sellerId(params.sellerId)
    .priceRange(params.minPrice, params.maxPrice)
    .build();
}

/**
 * Build user search query
 */
export function buildUserSearchQuery(query: string, limit?: number): string {
  const builder = createQueryBuilder();
  return builder
    .search(query)
    .pagination(limit)
    .build();
}

/**
 * Build metadata query
 */
export function buildMetadataQuery(marketplace: string): string {
  const builder = createQueryBuilder();
  return builder
    .marketplace(marketplace)
    .build();
}

