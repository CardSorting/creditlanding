# Wallet Module - Architecture Documentation

## Overview

The wallet module provides a centralized, industry-standard implementation for wallet state management and operations. It follows best practices including the Saga pattern, centralized state management, consistent error handling, and DRY principles.

## Architecture Principles

### 1. Single Source of Truth
- **Centralized Store**: All wallet state is managed in a single store (`walletStore`)
- **Immutable Updates**: State updates create new state objects, ensuring predictable behavior
- **Store Subscription**: React components subscribe to store changes for reactivity

### 2. Saga Pattern
- **Orchestration**: Complex operations are orchestrated using the saga pattern
- **Retry Logic**: Automatic retry with exponential backoff and jitter
- **Compensation**: Rollback support for failed operations
- **Error Recovery**: Structured error handling and recovery strategies

### 3. Unified Actions
- **Action Creators**: All wallet operations go through unified action creators
- **Consistent Interface**: Same pattern for all operations (load, refresh, claim)
- **Error Handling**: Centralized error handling in action layer
- **Type Safety**: Full TypeScript support with type-safe actions

### 4. Error Handling
- **Error Factory**: Centralized error creation with consistent structure
- **Type Guards**: Type-safe error checking utilities
- **Error Categorization**: Automatic error categorization (network, auth, validation, etc.)
- **Error Recovery**: Retry logic based on error type

## Module Structure

```
src/services/wallet/
├── index.ts           # Public API exports
├── store.ts           # Centralized state store
├── actions.ts         # Unified action creators
├── walletService.ts   # API service layer
├── walletSaga.ts      # Saga pattern orchestrator
├── types.ts           # Type definitions
├── errors.ts          # Error classes and factory
├── errorUtils.ts      # Error utilities and type guards
└── README.md          # This file
```

## Usage Guide

### Basic Usage with React Context

The easiest way to use the wallet in React components is through the `WalletContext`:

```typescript
import { useWallet } from '../contexts/WalletContext';

function MyComponent() {
  const { 
    wallet,           // WalletSummary | null
    balance,          // number
    status,           // WalletStatus
    error,            // WalletError | null
    isLoading,        // boolean
    loadWallet,       // () => Promise<void>
    refreshWallet,    // () => Promise<void>
    claimCredits,     // () => Promise<void>
  } = useWallet();

  // Use wallet data...
}
```

### Using Actions Directly

For more control, use actions directly:

```typescript
import { 
  loadWalletAction, 
  claimCreditsAction,
  refreshWalletAction 
} from '../services/wallet/actions';

// Load wallet
const result = await loadWalletAction();
if (result.success) {
  console.log('Wallet loaded:', result.data);
} else {
  console.error('Failed:', result.error);
}

// Claim credits with error throwing
try {
  await claimCreditsAction({ throwOnError: true });
  console.log('Credits claimed!');
} catch (error) {
  console.error('Claim failed:', error);
}
```

### Using the Store Directly

For non-React code or advanced use cases:

```typescript
import { 
  walletStore, 
  subscribeToWalletStore,
  getWalletStoreState 
} from '../services/wallet/store';

// Get current state
const state = getWalletStoreState();
console.log('Current balance:', state.wallet?.balance);

// Subscribe to changes
const unsubscribe = subscribeToWalletStore((state) => {
  console.log('Wallet updated:', state);
});

// Later, unsubscribe
unsubscribe();
```

### Using Wallet Operations Hook

For enhanced error handling in components:

```typescript
import { useWalletOperations } from '../hooks/useWalletOperations';

function CreditsPage() {
  const { 
    claimCredits,
    canClaim,
    hoursUntilNextClaim,
    isClaiming 
  } = useWalletOperations();

  const handleClaim = async () => {
    const result = await claimCredits();
    if (result.success) {
      // Success handling
    } else {
      // Error handling with result.error
    }
  };

  return (
    <button 
      onClick={handleClaim} 
      disabled={!canClaim || isClaiming}
    >
      Claim Credits
    </button>
  );
}
```

## State Management Flow

```
┌─────────────────┐
│   React Hook    │
│  (useWallet)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   WalletStore   │ ◄─── Single Source of Truth
│  (Centralized)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Actions      │ ◄─── Unified Action Creators
│  (loadWallet,   │
│   claimCredits) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Saga Pattern  │ ◄─── Orchestration & Retry
│  (Orchestrator) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Service    │ ◄─── HTTP Requests
│ (walletService) │
└─────────────────┘
```

## Error Handling

### Error Types

All errors are instances of `WalletError` with standardized codes:

```typescript
enum WalletErrorCode {
  WALLET_NOT_FOUND,
  INSUFFICIENT_BALANCE,
  CLAIM_COOLDOWN_ACTIVE,
  NETWORK_ERROR,
  // ... more codes
}
```

### Error Utilities

Use error utilities for type-safe error handling:

```typescript
import { 
  isWalletError,
  isNetworkError,
  isRetryableError,
  handleWalletError,
  ErrorCategory 
} from '../services/wallet/errorUtils';

try {
  await claimCreditsAction();
} catch (error) {
  if (isNetworkError(error)) {
    // Handle network error
  }
  
  if (isRetryableError(error)) {
    // Retry logic
  }
  
  const errorInfo = handleWalletError(error);
  console.log('Error category:', errorInfo.category);
  console.log('Retryable:', errorInfo.retryable);
}
```

## Saga Pattern

### Creating Custom Sagas

```typescript
import { WalletSagaBuilder } from '../services/wallet/walletSaga';

const saga = WalletSagaBuilder
  .create('load')
  .addStep({
    name: 'fetchWallet',
    execute: async () => {
      return await getWalletSummary();
    },
    retry: {
      maxAttempts: 3,
      backoffMs: 500,
    },
  })
  .build();

const result = await saga.execute();
```

### Saga Features

- **Retry Logic**: Automatic retry with exponential backoff
- **Compensation**: Rollback support for failed steps
- **Validation**: Step validation before execution
- **State Machine**: Clear state transitions

## Best Practices

### 1. Always Use Actions
Don't call services directly - use actions for consistent error handling:

```typescript
// ✅ Good
await loadWalletAction();

// ❌ Bad
await getWalletSummary();
```

### 2. Handle Errors Consistently
Use error utilities for type-safe error handling:

```typescript
// ✅ Good
if (isWalletError(error)) {
  // Handle wallet error
}

// ❌ Bad
if (error.message.includes('wallet')) {
  // Fragile string matching
}
```

### 3. Use Context for React Components
Prefer `useWallet()` hook in React components:

```typescript
// ✅ Good
const { balance, loadWallet } = useWallet();

// ❌ Bad
const [balance, setBalance] = useState(0);
```

### 4. Subscribe to Store Changes
For non-React code, subscribe to store changes:

```typescript
// ✅ Good
subscribeToWalletStore((state) => {
  // Handle state changes
});

// ❌ Bad
setInterval(() => {
  // Polling is inefficient
}, 1000);
```

## Migration Guide

### From Old Pattern

**Before:**
```typescript
const [wallet, setWallet] = useState(null);
const [loading, setLoading] = useState(false);

const loadWallet = async () => {
  setLoading(true);
  try {
    const data = await getWalletSummary();
    setWallet(data);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};
```

**After:**
```typescript
const { wallet, isLoading, loadWallet } = useWallet();
// That's it! Auto-loaded and managed.
```

## API Reference

See the exported types and functions in `index.ts` for the complete API reference.

## Testing

The wallet module is designed to be easily testable:

```typescript
import { walletStore, resetWalletAction } from '../services/wallet/store';
import { loadWalletAction } from '../services/wallet/actions';

beforeEach(() => {
  resetWalletAction();
});

test('loads wallet', async () => {
  const result = await loadWalletAction();
  expect(result.success).toBe(true);
  expect(walletStore.getState().wallet).toBeTruthy();
});
```

## Performance Considerations

1. **Computed Values Cached**: Claim eligibility and stats are cached in the store
2. **Selective Subscriptions**: Components only re-render when subscribed state changes
3. **Immutable Updates**: Efficient state updates using immutable patterns
4. **Auto-refresh**: Configurable auto-refresh interval (default: 30s)

## Troubleshooting

### Wallet not loading
- Check authentication status
- Verify API endpoint configuration
- Check browser console for errors

### Errors not showing
- Ensure error handling in components
- Check `error` from `useWallet()` hook
- Use error utilities for proper error checking

### State not updating
- Verify store subscription is active
- Check action execution success
- Ensure components are using `useWallet()` hook

