# Cart System Type Definitions

## Overview

Complete TypeScript type definitions for the Cart System. All types are exported from `src/services/cart/index.ts`.

## Cart Item Types

### `CartItemType`

String literal type for cart item types.

```typescript
type CartItemType = 
  | 'card_listing'
  | 'avatar_listing'
  | 'drop_listing'
  | 'design_set';
```

### `BaseCartItem`

Base interface for all cart items.

```typescript
interface BaseCartItem {
  id: string;                    // Unique cart item ID (generated)
  type: CartItemType;            // Item type
  itemId: string;                // The actual item ID (listing ID, design set ID, etc.)
  quantity: number;               // Quantity
  addedAt: Date;                 // When item was added
  updatedAt: Date;               // When item was last updated
}
```

### `CardCartItem`

Card listing cart item.

```typescript
interface CardCartItem extends BaseCartItem {
  type: 'card_listing';
  itemId: string;                 // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    designSetId?: string;
  };
}
```

### `AvatarCartItem`

Avatar listing cart item.

```typescript
interface AvatarCartItem extends BaseCartItem {
  type: 'avatar_listing';
  itemId: string;                 // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    avatarId: string;
  };
}
```

### `DropCartItem`

Drop listing cart item.

```typescript
interface DropCartItem extends BaseCartItem {
  type: 'drop_listing';
  itemId: string;                 // Listing ID
  metadata: {
    title: string;
    priceCredits: number;
    imageUrl?: string;
    sellerHandle?: string;
    dropStatus?: 'upcoming' | 'live' | 'ended';
    stockAvailable?: number | null;
  };
}
```

### `DesignSetCartItem`

Design set cart item (for print orders).

```typescript
interface DesignSetCartItem extends BaseCartItem {
  type: 'design_set';
  itemId: string;                 // Design set ID
  metadata: {
    name: string;
    variantType: 'alpha' | 'beta' | 'both';
    imageUrl?: string;
    // Note: Design sets don't have a price in credits
  };
}
```

### `CartItem`

Union type for all cart items.

```typescript
type CartItem = 
  | CardCartItem
  | AvatarCartItem
  | DropCartItem
  | DesignSetCartItem;
```

## Request Types

### `AddCardListingToCartRequest`

Request to add card listing to cart.

```typescript
interface AddCardListingToCartRequest {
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
```

### `AddAvatarListingToCartRequest`

Request to add avatar listing to cart.

```typescript
interface AddAvatarListingToCartRequest {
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
```

### `AddDropListingToCartRequest`

Request to add drop listing to cart.

```typescript
interface AddDropListingToCartRequest {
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
```

### `AddDesignSetToCartRequest`

Request to add design set to cart.

```typescript
interface AddDesignSetToCartRequest {
  type: 'design_set';
  designSetId: string;
  quantity?: number;
  variantType: 'alpha' | 'beta' | 'both';
  metadata: {
    name: string;
    imageUrl?: string;
  };
}
```

### `AddToCartRequest`

Union type for all add to cart requests.

```typescript
type AddToCartRequest = 
  | AddCardListingToCartRequest
  | AddAvatarListingToCartRequest
  | AddDropListingToCartRequest
  | AddDesignSetToCartRequest;
```

### `UpdateCartItemRequest`

Request to update cart item.

```typescript
interface UpdateCartItemRequest {
  itemId: string;
  quantity?: number;
  metadata?: Partial<CartItem['metadata']>;
}
```

## State Types

### `CartOperation`

Cart operation type.

```typescript
type CartOperation = 
  | 'add_item'
  | 'remove_item'
  | 'update_item'
  | 'clear_cart'
  | 'load_cart'
  | 'sync_cart'
  | 'checkout_cart';
```

### `CartStatus`

Cart state status.

```typescript
type CartStatus = 
  | 'idle'
  | 'loading'
  | 'adding'
  | 'removing'
  | 'updating'
  | 'syncing'
  | 'checking_out'
  | 'success'
  | 'error';
```

### `CartState`

Cart state interface.

```typescript
interface CartState {
  items: CartItem[];                    // Array of items
  itemsById: Record<string, CartItem>; // Normalized for O(1) lookups
  status: CartStatus;                   // Current status
  error: Error | null;                  // Last error
  lastOperation: CartOperation | null;  // Last operation
  lastUpdated: Date | null;             // Last update timestamp
  syncing: boolean;                     // Sync in progress
  syncedAt: Date | null;                // Last sync timestamp
}
```

### `CartStoreState`

Store state interface (extends CartState).

```typescript
interface CartStoreState extends CartState {
  // Additional store-specific state if needed
}
```

### `CartStoreActions`

Store actions interface.

```typescript
interface CartStoreActions {
  // State setters
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  updateItem: (itemId: string, updates: Partial<CartItem>) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  
  // Status setters
  setStatus: (status: CartStatus) => void;
  setError: (error: CartError | null) => void;
  setLastOperation: (operation: CartOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  setSyncing: (syncing: boolean) => void;
  setSyncedAt: (date: Date | null) => void;
  
  // Combined actions
  reset: () => void;
  setLoading: (operation: CartOperation) => void;
  setSuccess: () => void;
  setFailure: (error: CartError, operation: CartOperation | null) => void;
}
```

### `CartStore`

Full store interface (state + actions).

```typescript
type CartStore = CartStoreState & CartStoreActions;
```

### `CartStoreSubscriber`

Store subscriber function type.

```typescript
type CartStoreSubscriber = (state: CartStoreState) => void;
```

## Summary Types

### `CartSummary`

Cart summary interface.

```typescript
interface CartSummary {
  totalItems: number;                           // Total number of items
  totalQuantity: number;                        // Total quantity
  totalCredits: number;                         // Total credits (digital items only)
  itemsByType: Record<CartItemType, number>;    // Items grouped by type
  hasDesignSets: boolean;                       // Whether cart has design sets
}
```

## Checkout Types

### `CartCheckoutRequest`

Checkout request interface.

```typescript
interface CartCheckoutRequest {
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
```

### `CartCheckoutResponse`

Checkout response interface.

```typescript
interface CartCheckoutResponse {
  success: boolean;
  orders: Array<{
    orderId: string;
    itemType: CartItemType;
    items: CartItem[];
  }>;
  totalCredits: number;
  message?: string;
}
```

## Action Types

### `CartActionResult`

Action result interface.

```typescript
interface CartActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: CartError;
}
```

### `CartActionOptions`

Action options interface.

```typescript
interface CartActionOptions {
  updateStore?: boolean;      // Update store (default: true)
  throwOnError?: boolean;     // Throw on error (default: false)
  syncToBackend?: boolean;    // Sync to backend (default: false)
}
```

### `CheckoutActionOptions`

Checkout action options interface.

```typescript
interface CheckoutActionOptions {
  throwOnError?: boolean;     // Throw on error (default: false)
  updateStore?: boolean;       // Update store (default: true)
}
```

## Error Types

### `CartErrorCode`

Cart error code enumeration.

```typescript
enum CartErrorCode {
  // Item errors
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
  ITEM_ALREADY_IN_CART = 'ITEM_ALREADY_IN_CART',
  ITEM_INVALID = 'ITEM_INVALID',
  ITEM_TYPE_INVALID = 'ITEM_TYPE_INVALID',
  
  // Quantity errors
  QUANTITY_INVALID = 'QUANTITY_INVALID',
  QUANTITY_EXCEEDED = 'QUANTITY_EXCEEDED',
  QUANTITY_OUT_OF_STOCK = 'QUANTITY_OUT_OF_STOCK',
  
  // Cart errors
  CART_LOAD_FAILED = 'CART_LOAD_FAILED',
  CART_SAVE_FAILED = 'CART_SAVE_FAILED',
  CART_SYNC_FAILED = 'CART_SYNC_FAILED',
  CART_CLEAR_FAILED = 'CART_CLEAR_FAILED',
  
  // Checkout errors
  CHECKOUT_FAILED = 'CHECKOUT_FAILED',
  CHECKOUT_INSUFFICIENT_BALANCE = 'CHECKOUT_INSUFFICIENT_BALANCE',
  CHECKOUT_ITEM_UNAVAILABLE = 'CHECKOUT_ITEM_UNAVAILABLE',
  CHECKOUT_VALIDATION_FAILED = 'CHECKOUT_VALIDATION_FAILED',
  
  // Validation errors
  INVALID_ITEM_ID = 'INVALID_ITEM_ID',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  INVALID_METADATA = 'INVALID_METADATA',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Storage errors
  STORAGE_ERROR = 'STORAGE_ERROR',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  
  // Unknown errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}
```

### `CartErrorDetails`

Cart error details interface.

```typescript
interface CartErrorDetails {
  code: CartErrorCode;
  message: string;
  statusCode?: number;
  retryable?: boolean;
  context?: Record<string, unknown>;
}
```

### `CartError`

Cart error class.

```typescript
class CartError extends Error {
  code: CartErrorCode;
  statusCode?: number;
  retryable: boolean;
  context?: Record<string, unknown>;
  
  constructor(details: CartErrorDetails);
  isRetryable(): boolean;
  getContext(): Record<string, unknown> | undefined;
}
```

## Service Types

### `ServiceConfig`

Service configuration interface.

```typescript
interface ServiceConfig {
  enableBackendSync: boolean;   // Enable backend sync (default: true)
  retry: {
    maxAttempts: number;        // Max retry attempts (default: 3)
    backoffMs: number;          // Backoff milliseconds (default: 1000)
  };
  timeoutMs: number;            // Timeout milliseconds (default: 10000)
}
```

### `SyncState`

Sync state interface.

```typescript
interface SyncState {
  lastSyncedAt: string | null;
  backendAvailable: boolean;
  pendingSync: boolean;
}
```

## Saga Types

### `SagaStatus`

Saga status enumeration.

```typescript
enum SagaStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}
```

### `SagaStep`

Saga step interface.

```typescript
interface SagaStep<TInput = any, TOutput = any> {
  name: string;                 // Unique step identifier
  execute: (input: TInput, context: SagaContext) => Promise<TOutput>;
  compensate?: (input: TInput, output: TOutput, context: SagaContext) => Promise<void>;
  validate?: (input: TInput, context: SagaContext) => Promise<boolean>;
  retry?: {
    maxAttempts: number;
    backoffMs: number;
  };
}
```

### `SagaContext`

Saga context interface.

```typescript
interface SagaContext {
  operation: CartOperation;
  status: SagaStatus;
  currentStep?: string;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  metadata?: Record<string, unknown>;
}
```

### `SagaExecutionResult`

Saga execution result interface.

```typescript
interface SagaExecutionResult<T = any> {
  status: SagaStatus;
  result?: T;
  error?: CartError;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
}
```

## Checkout Orchestrator Types

### `CheckoutStatus`

Checkout status enumeration.

```typescript
enum CheckoutStatus {
  IDLE = 'idle',
  VALIDATING = 'validating',
  PROCESSING_DIGITAL = 'processing_digital',
  PROCESSING_DESIGN_SETS = 'processing_design_sets',
  COMPLETING = 'completing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}
```

### `CheckoutState`

Checkout state interface.

```typescript
interface CheckoutState {
  status: CheckoutStatus;
  currentStep: string | null;
  processedItems: string[];
  failedItems: Array<{ itemId: string; error: string }>;
  orders: Array<{
    orderId: string;
    itemType: string;
    items: CartItem[];
  }>;
  totalCredits: number;
  error: CartError | null;
  metadata?: Record<string, unknown>;
}
```

### `CheckoutContext`

Checkout context interface.

```typescript
interface CheckoutContext {
  request: CartCheckoutRequest;
  state: CheckoutState;
  walletBalance: number;
  userId: string;
}
```

## Action Factory Types

### `ActionFactoryConfig`

Action factory configuration interface.

```typescript
interface ActionFactoryConfig<TInput, TOutput> {
  operation: CartOperation;
  validate?: (input: TInput) => Promise<boolean> | boolean;
  transform?: (input: TInput) => Promise<TOutput> | TOutput;
  execute: (input: TInput) => Promise<TOutput>;
  updateStore?: (output: TOutput, input: TInput) => void | Promise<void>;
  compensate?: (input: TInput, output: TOutput) => Promise<void>;
  syncToBackend?: (input: TInput, output: TOutput) => Promise<void>;
  defaultOptions?: Partial<CartActionOptions>;
}
```

## Context Types

### `CartContextValue`

Cart context value interface.

```typescript
interface CartContextValue {
  // State
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  totalCredits: number;
  summary: CartSummary;
  hasItems: boolean;
  isEmpty: boolean;
  isLoading: boolean;
  isAdding: boolean;
  isRemoving: boolean;
  isUpdating: boolean;
  isSyncing: boolean;
  isCheckingOut: boolean;
  error: string | null;
  status: string;
  
  // Actions
  addToCart: (request: AddToCartRequest, options?: CartActionOptions) => Promise<any>;
  removeFromCart: (itemId: string, options?: CartActionOptions) => Promise<any>;
  updateItem: (request: UpdateCartItemRequest, options?: CartActionOptions) => Promise<any>;
  clearCart: (options?: CartActionOptions) => Promise<any>;
  syncCart: (options?: CartActionOptions) => Promise<any>;
  
  // Utilities
  getItemById: (itemId: string) => CartItem | undefined;
  refreshCart: () => Promise<void>;
}
```

## Type Guards

### Type Checking Helpers

```typescript
// Check if item is card listing
function isCardCartItem(item: CartItem): item is CardCartItem {
  return item.type === 'card_listing';
}

// Check if item is avatar listing
function isAvatarCartItem(item: CartItem): item is AvatarCartItem {
  return item.type === 'avatar_listing';
}

// Check if item is drop listing
function isDropCartItem(item: CartItem): item is DropCartItem {
  return item.type === 'drop_listing';
}

// Check if item is design set
function isDesignSetCartItem(item: CartItem): item is DesignSetCartItem {
  return item.type === 'design_set';
}
```

## Usage Examples

### Type-Safe Item Creation

```typescript
const cardItem: CardCartItem = {
  id: 'item-123',
  type: 'card_listing',
  itemId: 'listing-456',
  quantity: 1,
  addedAt: new Date(),
  updatedAt: new Date(),
  metadata: {
    title: 'Card Title',
    priceCredits: 100,
  },
};
```

### Type-Safe Request Creation

```typescript
const request: AddCardListingToCartRequest = {
  type: 'card_listing',
  listingId: 'listing-456',
  quantity: 1,
  metadata: {
    title: 'Card Title',
    priceCredits: 100,
  },
};
```

### Type Guards Usage

```typescript
cart.items.forEach(item => {
  if (isCardCartItem(item)) {
    // TypeScript knows item is CardCartItem
    console.log(item.metadata.priceCredits);
  } else if (isDesignSetCartItem(item)) {
    // TypeScript knows item is DesignSetCartItem
    console.log(item.metadata.variantType);
  }
});
```

