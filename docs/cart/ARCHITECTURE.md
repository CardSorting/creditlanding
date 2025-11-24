# Cart System Architecture

## Overview

The Cart System follows industry-standard patterns and best practices to provide a robust, scalable, and maintainable shopping cart implementation.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      React Components                        │
│  (CartSidebar, CartItem, AddToCartButton, etc.)             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Hooks & Context                     │
│  (useCart, useCartItems, CartContext, CartProvider)         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                      Cart Actions                            │
│  (addToCartAction, removeFromCartAction, etc.)              │
│  └── Action Factory Pattern                                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Cart Store                                │
│  (Centralized State Management)                             │
│  └── Middleware (localStorage persistence)                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                  Service Layer                               │
│  (Backend API + localStorage fallback)                      │
│  └── Retry Logic + Error Recovery                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
┌───────────────┐              ┌───────────────┐
│  Backend API  │              │ localStorage  │
│  (/api/v1/    │              │  (Fallback)   │
│   cart/*)     │              │               │
└───────────────┘              └───────────────┘
```

## Core Components

### 1. Cart Store (`store.ts`)

**Purpose**: Centralized state management with immutable updates.

**Key Features**:
- Single source of truth for cart state
- Immutable state updates
- Subscriber pattern for reactivity
- Middleware support (localStorage persistence)
- Normalized data structure (items + itemsById)

**State Structure**:
```typescript
interface CartStoreState {
  items: CartItem[];                    // Array of items
  itemsById: Record<string, CartItem>;   // O(1) lookup
  status: CartStatus;                    // Current operation status
  error: Error | null;                   // Last error
  lastOperation: CartOperation | null;   // Last operation performed
  lastUpdated: Date | null;             // Last update timestamp
  syncing: boolean;                      // Sync in progress
  syncedAt: Date | null;                 // Last sync timestamp
}
```

**Pattern**: Centralized Store Pattern with Middleware

### 2. Service Layer (`serviceLayer.ts`)

**Purpose**: Unified API for backend and localStorage operations.

**Key Features**:
- Backend availability detection
- Automatic fallback to localStorage
- Retry logic with exponential backoff
- Optimistic updates (localStorage first)
- Conflict resolution strategies

**Flow**:
1. Check backend availability
2. If available: Execute backend operation
3. If unavailable: Use localStorage
4. Mark for sync when backend becomes available

**Pattern**: Strategy Pattern with Fallback

### 3. Action Factory (`actionFactory.ts`)

**Purpose**: DRY pattern for creating consistent cart actions.

**Key Features**:
- Factory pattern for action creation
- Consistent error handling
- Validation, transformation, execution pipeline
- Store update integration
- Backend sync integration

**Pattern**: Factory Pattern

### 4. Saga Orchestrator (`saga.ts` & `checkoutOrchestrator.ts`)

**Purpose**: Reliable checkout process with compensation.

**Key Features**:
- State machine-based orchestration
- Step-by-step execution
- Automatic compensation (rollback) on failure
- Retry logic per step
- Clear state transitions

**Checkout Flow**:
```
VALIDATING → PROCESSING_DIGITAL → PROCESSING_DESIGN_SETS → COMPLETING → COMPLETED
                                                                    ↓
                                                                  FAILED
```

**Pattern**: Saga Pattern (Orchestration-based)

### 5. Error Factory (`errors.ts`)

**Purpose**: Standardized error handling.

**Key Features**:
- Centralized error definitions
- Consistent error messages
- Error codes and context
- Retryable flag
- API error mapping

**Pattern**: Factory Pattern for Errors

### 6. Selectors (`selectors.ts`)

**Purpose**: Efficient computed state access.

**Key Features**:
- Pure functions
- Memoization support
- Type-safe selectors
- Derived state calculations

**Pattern**: Selector Pattern

## Design Patterns Used

### 1. Centralized Store Pattern
- Single source of truth
- Immutable updates
- Subscriber pattern

### 2. Factory Pattern
- Action creation (`actionFactory.ts`)
- Error creation (`errors.ts`)
- Saga step creation (`sagaSteps.ts`)

### 3. Saga Pattern
- Checkout orchestration
- Compensation on failure
- State machine transitions

### 4. Strategy Pattern
- Backend vs localStorage
- Item type handlers
- Error recovery strategies

### 5. Observer Pattern
- Store subscribers
- Reactive updates

### 6. Selector Pattern
- Computed state access
- Derived values

## Data Flow

### Adding Item to Cart

```
1. Component calls addToCartAction(request)
   ↓
2. Action Factory validates and transforms request
   ↓
3. Saga validates item (optional)
   ↓
4. Service Layer adds to localStorage (optimistic)
   ↓
5. Store updates (addItem)
   ↓
6. Middleware persists to localStorage
   ↓
7. Subscribers notified (UI updates)
   ↓
8. Service Layer syncs to backend (async)
   ↓
9. Store updates sync status
```

### Checkout Process

```
1. Component calls checkoutCartAction(request)
   ↓
2. Checkout Orchestrator initializes saga
   ↓
3. Validation Step:
   - Validate cart not empty
   - Validate balance sufficient
   - Validate shipping info (if design sets)
   ↓
4. Process Digital Items Step:
   - For each digital item:
     - Get handler
     - Validate item
     - Process purchase
     - Track result
   ↓
5. Process Design Sets Step:
   - For each design set:
     - Validate shipping info
     - Create checkout session
     - Create print order
     - Track result
   ↓
6. Complete Checkout Step:
   - Update store status
   - Clear cart (if all succeeded)
   ↓
7. Return result or compensate on failure
```

## State Management

### Store Updates

All store updates are:
- **Immutable**: New state objects created
- **Normalized**: Both array and object representations
- **Synchronous**: Immediate UI updates
- **Persisted**: Automatic localStorage sync

### State Transitions

```
idle → loading → success
idle → adding → success
idle → removing → success
idle → updating → success
idle → syncing → success
idle → checking_out → success/error
```

## Error Handling

### Error Flow

1. **Error Occurs**: Operation fails
2. **Error Factory**: Creates standardized error
3. **Store Update**: Error stored in state
4. **Retry Logic**: Automatic retry (if retryable)
5. **Compensation**: Rollback (if saga step)
6. **User Notification**: Error message displayed

### Error Types

- **Item Errors**: Not found, invalid, already in cart
- **Quantity Errors**: Invalid, exceeded, out of stock
- **Cart Errors**: Load failed, save failed, sync failed
- **Checkout Errors**: Failed, insufficient balance, validation failed
- **Network Errors**: Network error, timeout
- **Storage Errors**: Storage error, quota exceeded

## Backend Integration

### API Endpoints

- `GET /api/v1/cart` - Fetch cart
- `POST /api/v1/cart/sync` - Sync cart
- `POST /api/v1/cart/items` - Add item
- `DELETE /api/v1/cart/items/:id` - Remove item
- `PATCH /api/v1/cart/items/:id` - Update item
- `DELETE /api/v1/cart` - Clear cart

### Sync Strategy

1. **Optimistic Updates**: localStorage first
2. **Backend Sync**: Async sync to backend
3. **Conflict Resolution**: Backend wins on conflict
4. **Pending Sync**: Track pending changes
5. **Auto Sync**: Sync when backend available

## Performance Considerations

### Optimizations

1. **Normalized Data**: O(1) item lookups
2. **Selectors**: Memoized computed values
3. **Debounced Sync**: Batch backend syncs
4. **Lazy Loading**: Load cart on demand
5. **Optimistic Updates**: Immediate UI feedback

### Scalability

- **Item Limit**: No hard limit (handled by backend)
- **Storage**: localStorage with quota handling
- **Sync**: Batch operations when possible
- **Memory**: Efficient data structures

## Security Considerations

1. **Validation**: All inputs validated
2. **Sanitization**: Data sanitized before storage
3. **Error Messages**: No sensitive data in errors
4. **Idempotency**: Safe to retry operations
5. **Authentication**: Backend handles auth

## Testing Strategy

### Unit Tests
- Store operations
- Selectors
- Error factory
- Saga steps

### Integration Tests
- Action factory
- Service layer
- Checkout orchestrator

### E2E Tests
- Full checkout flow
- Error scenarios
- Offline scenarios

## Future Enhancements

1. **Cart Sharing**: Share cart between users
2. **Cart Templates**: Save cart configurations
3. **Wishlist Integration**: Convert wishlist to cart
4. **Analytics**: Cart abandonment tracking
5. **A/B Testing**: Cart UI variations

