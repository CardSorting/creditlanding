/**
 * Cart Types
 * 
 * Centralized type definitions for cart operations.
 * Single source of truth for cart-related types.
 */

// ============================================
// Cart Item Types
// ============================================

/**
 * Cart item type - string literal type for type safety
 */
export type CartItemType = 
  | 'card_listing'
  | 'avatar_listing'
  | 'drop_listing'
  | 'design_set';

/**
 * Base cart item interface
 */
export interface BaseCartItem {
  id: string; // Unique cart item ID (generated)
  type: CartItemType;
  itemId: string; // The actual item ID (listing ID, design set ID, etc.)
  quantity: number;
  addedAt: Date;
  updatedAt: Date;
}

/**
 * Card listing cart item
 */
export interface CardCartItem extends BaseCartItem {
  type: 'card_listing';
  itemId: string; // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    designSetId?: string;
  };
}

/**
 * Avatar listing cart item
 */
export interface AvatarCartItem extends BaseCartItem {
  type: 'avatar_listing';
  itemId: string; // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    avatarId: string;
  };
}

/**
 * Drop listing cart item
 */
export interface DropCartItem extends BaseCartItem {
  type: 'drop_listing';
  itemId: string; // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    dropStatus?: 'upcoming' | 'live' | 'ended';
    stockAvailable?: number | null;
  };
}

/**
 * Design set cart item (for print orders)
 */
export interface DesignSetCartItem extends BaseCartItem {
  type: 'design_set';
  itemId: string; // Design set ID
  metadata: {
    name: string;
    variantType: 'alpha' | 'beta' | 'both';
    imageUrl?: string;
    // Note: Design sets don't have a price in credits, they're for print orders
  };
}

/**
 * Union type for all cart items
 */
export type CartItem = 
  | CardCartItem
  | AvatarCartItem
  | DropCartItem
  | DesignSetCartItem;

// ============================================
// Type Guards
// ============================================

/**
 * Type guard to check if item is a card listing
 */
export function isCardCartItem(item: CartItem): item is CardCartItem {
  return item.type === 'card_listing';
}

/**
 * Type guard to check if item is an avatar listing
 */
export function isAvatarCartItem(item: CartItem): item is AvatarCartItem {
  return item.type === 'avatar_listing';
}

/**
 * Type guard to check if item is a drop listing
 */
export function isDropCartItem(item: CartItem): item is DropCartItem {
  return item.type === 'drop_listing';
}

/**
 * Type guard to check if item is a design set
 */
export function isDesignSetCartItem(item: CartItem): item is DesignSetCartItem {
  return item.type === 'design_set';
}

// ============================================
// Cart Operation Types
// ============================================

/**
 * Cart operation type - string literal type for better type safety
 */
export type CartOperation = 
  | 'add_item'
  | 'remove_item'
  | 'update_item'
  | 'clear_cart'
  | 'load_cart'
  | 'sync_cart'
  | 'checkout_cart';

/**
 * Cart state status
 * Type-safe status enumeration for cart state machine
 */
export type CartStatus = 
  | 'idle'
  | 'loading'
  | 'adding'
  | 'removing'
  | 'updating'
  | 'syncing'
  | 'checking_out'
  | 'success'
  | 'error';

// ============================================
// Add to Cart Request Types
// ============================================

export interface AddCardListingToCartRequest {
  type: 'card_listing';
  listingId: string;
  quantity?: number;
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    designSetId?: string;
  };
}

export interface AddAvatarListingToCartRequest {
  type: 'avatar_listing';
  listingId: string;
  quantity?: number;
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    avatarId: string;
  };
}

export interface AddDropListingToCartRequest {
  type: 'drop_listing';
  listingId: string;
  quantity?: number;
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    dropStatus?: 'upcoming' | 'live' | 'ended';
    stockAvailable?: number | null;
  };
}

export interface AddDesignSetToCartRequest {
  type: 'design_set';
  designSetId: string;
  quantity?: number;
  variantType: 'alpha' | 'beta' | 'both';
  metadata: {
    name: string;
    imageUrl?: string;
  };
}

export type AddToCartRequest = 
  | AddCardListingToCartRequest
  | AddAvatarListingToCartRequest
  | AddDropListingToCartRequest
  | AddDesignSetToCartRequest;

// ============================================
// Update Cart Item Request
// ============================================

export interface UpdateCartItemRequest {
  itemId: string;
  quantity?: number;
  metadata?: Partial<CartItem['metadata']>;
}

// ============================================
// Cart Summary Types
// ============================================

export interface CartSummary {
  totalItems: number;
  totalQuantity: number;
  totalCredits: number; // Total for digital items (cards, avatars, drops)
  itemsByType: Record<CartItemType, number>;
  hasDesignSets: boolean; // Design sets require shipping, separate checkout
}

// ============================================
// Cart State Data
// ============================================

export interface CartState {
  items: CartItem[];
  itemsById: Record<string, CartItem>; // Normalized for O(1) lookups
  status: CartStatus;
  error: Error | null;
  lastOperation: CartOperation | null;
  lastUpdated: Date | null;
  syncing: boolean;
  syncedAt: Date | null;
}

// ============================================
// Cart Checkout Types
// ============================================

export interface CartCheckoutRequest {
  items: CartItem[];
  shippingInfo?: {
    name: string;
    email: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone?: string;
    notes?: string;
  };
  idempotencyKey?: string;
}

export interface CartCheckoutResponse {
  success: boolean;
  orders: Array<{
    orderId: string;
    itemType: CartItemType;
    items: CartItem[];
  }>;
  totalCredits: number;
  message?: string;
}

