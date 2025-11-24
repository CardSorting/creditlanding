# Transaction Orchestrator - Unified Transaction System

## Overview

The Transaction Orchestrator is the **single source of truth** for all transaction operations. It coordinates validation, security, execution, analytics, error handling, and state management in one unified system.

## Architecture

```
Transaction Request
    ↓
Transaction Orchestrator (Single Entry Point)
    ↓
├── Validation Engine
├── Security Service
├── Analytics Service
├── Queue Manager (if offline)
├── Transaction Manager
│   ├── Saga Pattern
│   ├── State Management
│   └── Error Handling
└── Result Processing
```

## Key Features

### 1. Single Source of Truth ✅
- **One entry point** for all transaction operations
- **Centralized coordination** of all subsystems
- **Consistent behavior** across all transaction types

### 2. Automatic Orchestration ✅
- **Validation** - Automatic validation before execution
- **Security** - Automatic security checks
- **Analytics** - Automatic tracking and pattern detection
- **Queuing** - Automatic offline support
- **Error Handling** - Automatic error recovery

### 3. Reduced Boilerplate ✅
- **~90% less code** needed for transaction operations
- **Automatic state management**
- **Automatic error handling**
- **Automatic analytics tracking**

## Usage

### Simple Transaction (Recommended)

```typescript
import { transact } from '@/services/wallet';

// Simplest possible API
const result = await transact({
  operation: 'purchase',
  amount: 100,
  listingId: 'listing123',
});

if (result.success) {
  console.log('Success!', result.data);
}
```

### Convenience Functions

```typescript
import { purchase, sell, refund, grant } from '@/services/wallet';

// Even simpler for common operations
await purchase('listing123', 100);
await sell('listing123', 100, 'buyer456');
await refund('transaction123', 100);
await grant(100, 'Daily grant');
```

### With Options

```typescript
import { transact } from '@/services/wallet';

const result = await transact({
  operation: 'purchase',
  amount: 100,
  listingId: 'listing123',
}, {
  // Validation
  validate: true,
  validationRules: ['minAmount', 'sufficientBalance'],
  
  // Analytics
  trackAnalytics: true,
  detectPatterns: true,
  
  // Offline support
  queueIfOffline: true,
  queuePriority: 10,
  
  // Error handling
  throwOnError: false,
  onError: (error, context) => {
    console.error('Transaction failed:', error);
  },
  
  // Success handling
  onSuccess: (result, context) => {
    console.log('Transaction succeeded:', result);
  },
});
```

### Batch Operations

```typescript
import { transactBatch } from '@/services/wallet';

const results = await transactBatch([
  { operation: 'purchase', amount: 50, listingId: 'listing1' },
  { operation: 'purchase', amount: 50, listingId: 'listing2' },
], {
  validate: true,
  trackAnalytics: true,
});
```

### Using Orchestrator Directly

```typescript
import { transactionOrchestrator } from '@/services/wallet';

const result = await transactionOrchestrator.execute({
  operation: 'purchase',
  amount: 100,
  listingId: 'listing123',
}, {
  validate: true,
  trackAnalytics: true,
});
```

## Orchestration Flow

### 1. Validation Phase
- Validates transaction request
- Checks business rules
- Applies custom validation rules
- Returns validation errors/warnings

### 2. Security Phase
- Validates security context
- Checks permissions
- Applies rate limiting
- Generates security headers

### 3. Analytics Phase (Pre-Transaction)
- Calculates current analytics
- Detects patterns
- Tracks transaction metrics

### 4. Execution Phase
- Queues if offline
- Executes transaction via saga
- Manages state updates
- Handles errors

### 5. Analytics Phase (Post-Transaction)
- Updates analytics
- Detects new patterns
- Tracks success/failure

### 6. Result Phase
- Processes result
- Calls success/error handlers
- Updates state
- Returns result

## Benefits

### For Developers
- **Simplified API** - One function for all operations
- **Less Code** - ~90% reduction in boilerplate
- **Automatic Everything** - Validation, security, analytics, etc.
- **Type Safe** - Full TypeScript support
- **Clear Errors** - Consistent error handling

### For System
- **Single Source of Truth** - One place for all logic
- **Consistent Behavior** - Same flow for all transactions
- **Better Monitoring** - Built-in analytics and tracking
- **Offline Support** - Automatic queuing
- **Error Recovery** - Automatic retry and compensation

## Comparison

### Before (Old Way)
```typescript
// 50+ lines of boilerplate
const actions = getWalletStoreActions();
const transactionId = `tx_${Date.now()}_${Math.random()...}`;

// Validation
const validation = await validateTransaction(request);
if (!validation.valid) {
  // Handle error...
}

// Security
const security = await SecurityService.validateOperation(...);
if (!security.allowed) {
  // Handle error...
}

// Analytics
const preAnalytics = calculateTransactionAnalytics();

// Queue if offline
if (!navigator.onLine) {
  const queueId = queueTransaction(...);
  // Handle queued...
}

// Execute
const result = await transactionManager.execute(...);

// Post-analytics
const postAnalytics = calculateTransactionAnalytics();

// Update state
actions.setWallet(result.data.wallet);
// ... more state updates

// Error handling
if (!result.success) {
  // Handle error...
}
```

### After (New Way)
```typescript
// 1 line - everything handled automatically
import { transact } from '@/services/wallet';

const result = await transact({
  operation: 'purchase',
  amount: 100,
  listingId: 'listing123',
});
```

## Best Practices

### 1. Use Simplified API
```typescript
// ✅ Recommended
import { transact, purchase } from '@/services/wallet';
await purchase('listing123', 100);

// ❌ Not recommended (unless you need fine-grained control)
import { transactionOrchestrator } from '@/services/wallet';
await transactionOrchestrator.execute(...);
```

### 2. Enable All Features
```typescript
// ✅ Recommended - Enable all features
await transact(request, {
  validate: true,
  trackAnalytics: true,
  queueIfOffline: true,
  detectPatterns: true,
});
```

### 3. Use Error Handlers
```typescript
// ✅ Recommended - Use error handlers
await transact(request, {
  onError: (error, context) => {
    // Log error
    // Send to monitoring
    // Show user-friendly message
  },
  onSuccess: (result, context) => {
    // Track success
    // Update UI
    // Show confirmation
  },
});
```

## Migration Guide

### From Transaction Manager
```typescript
// Before
import { transactionManager } from '@/services/wallet';
await transactionManager.execute(request, options);

// After
import { transact } from '@/services/wallet';
await transact(request, options);
```

### From Transaction Actions
```typescript
// Before
import { purchaseAction } from '@/services/wallet';
await purchaseAction('listing123', 100);

// After
import { purchase } from '@/services/wallet';
await purchase('listing123', 100);
```

## Conclusion

The Transaction Orchestrator provides:
- **Single source of truth** for all transaction operations
- **~90% reduction** in boilerplate code
- **Automatic orchestration** of all subsystems
- **Simplified API** for better developer experience
- **Better maintainability** through centralization
- **Industry best practices** throughout

Use the simplified facade API (`transact`, `purchase`, `sell`, etc.) for the cleanest possible experience.

