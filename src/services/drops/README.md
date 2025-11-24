# Drops Service - Centralized Architecture

## Overview

The Drops Service has been refactored to follow industry-standard patterns with a centralized architecture. This provides:

- **Saga Pattern**: Orchestration-based state management with retry logic and error recovery
- **Centralized State**: Single source of truth for all drops state
- **Consistent Errors**: Unified error handling with clear error types
- **DRY Principles**: Reusable components reduce boilerplate
- **Type Safety**: Full TypeScript support with centralized types
- **Maintainability**: Clear separation of concerns and consistent patterns

## Architecture

### Directory Structure

```
src/services/drops/
├── types.ts              # Centralized type definitions
├── errors.ts             # Centralized error handling
├── store.ts              # Centralized state management
├── saga.ts               # Saga orchestrator
├── sagaSteps.ts          # Reusable saga step builders
├── service.ts            # Service layer with saga builders
├── actionExecutor.ts     # Action execution with error handling
├── actionFactory.ts      # Action factory for creating actions
├── actions.ts            # Action creators
├── index.ts              # Centralized exports
└── README.md            # This file
```

## Core Components

### 1. Types (`types.ts`)

Single source of truth for all drops-related types:
- `DropsOperation` - Operation types
- `DropsStatus` - Status enumeration
- `DropListing` - Drop listing interface
- `DropOwnershipToken` - Ownership token interface
- `CollectionResponse` - Collection response interface
- And many more...

### 2. Errors (`errors.ts`)

Centralized error handling:
- `DropsError` - Custom error class
- `DropsErrorFactory` - Error factory for consistent error creation
- `DropsErrorCode` - Error code enumeration

**Usage:**
```typescript
import { DropsErrorFactory } from './errors';

try {
  // ... operation
} catch (error) {
  const dropsError = DropsErrorFactory.fromApiError(error, { listingId });
  // Handle error
}
```

### 3. Store (`store.ts`)

Centralized state management:
- Single source of truth for all drops state
- Immutable state updates
- Subscriber pattern for reactivity
- Middleware support for logging/analytics

**Usage:**
```typescript
import { getDropsStore, subscribeToDropsStore } from './store';

const store = getDropsStore();
store.setLiveDrops(drops);

// Subscribe to changes
const unsubscribe = subscribeToDropsStore((state) => {
  console.log('State updated:', state);
});
```

### 4. Saga (`saga.ts`)

Saga orchestrator for complex operations:
- State machine-based orchestration
- Retry logic with exponential backoff
- Error recovery strategies
- Compensation (rollback) support

**Usage:**
```typescript
import { DropsSagaBuilder } from './saga';

const saga = DropsSagaBuilder.create('load_drops')
  .addStep(createFetchStep('fetch_drops', async () => {
    return await fetchDrops();
  }))
  .build();

const result = await saga.execute();
```

### 5. Saga Steps (`sagaSteps.ts`)

Reusable saga step builders:
- `createFetchStep` - Fetch data with retry
- `createParallelStep` - Execute multiple operations in parallel
- `createValidationStep` - Validate input
- `createTransformStep` - Transform data
- And more...

### 6. Service (`service.ts`)

Service layer that wraps API calls with saga builders:
- All API functions are internal
- Saga builders create sagas for each operation
- Consistent error handling

**Example:**
```typescript
export function createLoadLiveDropsSaga(params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_live_drops', { params })
    .addStep(
      createFetchStep('fetch_live_drops', async () => {
        return await fetchLiveDrops(params);
      })
    )
    .build();
}
```

### 7. Action Executor (`actionExecutor.ts`)

Unified action execution:
- Automatic error handling
- Retry logic
- Store updates
- Optimistic updates support

### 8. Action Factory (`actionFactory.ts`)

Factory for creating actions:
- `createLoadAction` - Load data and update store
- `createCreateAction` - Create resource and add to store
- `createUpdateAction` - Update resource in store
- `createDeleteAction` - Remove resource from store

### 9. Actions (`actions.ts`)

Action creators using factories:
- `loadLiveDropsAction` - Load live drops
- `loadUpcomingDropsAction` - Load upcoming drops
- `createDropAction` - Create a drop
- And many more...

**Usage:**
```typescript
import { loadLiveDropsAction } from './actions';

const result = await loadLiveDropsAction({ limit: 20, offset: 0 });
if (result.success) {
  console.log('Drops loaded:', result.data);
} else {
  console.error('Error:', result.error);
}
```

## Best Practices

### 1. Use Actions, Not Direct API Calls

✅ **Good:**
```typescript
import { loadLiveDropsAction } from './actions';
const result = await loadLiveDropsAction({ limit: 20 });
```

❌ **Bad:**
```typescript
import { fetchLiveDrops } from './service';
const drops = await fetchLiveDrops({ limit: 20 });
```

### 2. Use Store for State Management

✅ **Good:**
```typescript
import { getDropsStore } from './store';
const store = getDropsStore();
const liveDrops = store.liveDrops;
```

❌ **Bad:**
```typescript
const [drops, setDrops] = useState([]);
```

### 3. Handle Errors Consistently

✅ **Good:**
```typescript
const result = await loadLiveDropsAction({});
if (!result.success) {
  // Handle error using result.error
  console.error(result.error.message);
}
```

❌ **Bad:**
```typescript
try {
  const drops = await fetchLiveDrops({});
} catch (error) {
  // Inconsistent error handling
}
```

### 4. Use Type-Safe Operations

✅ **Good:**
```typescript
import type { DropListing } from './types';
const drops: DropListing[] = await loadLiveDropsAction({}).then(r => r.data || []);
```

❌ **Bad:**
```typescript
const drops: any = await fetchLiveDrops({});
```

## Migration Guide

### From Old API to New Actions

**Before:**
```typescript
import { fetchLiveDrops } from '../services/drops';
const drops = await fetchLiveDrops({ limit: 20 });
```

**After:**
```typescript
import { loadLiveDropsAction } from '../services/drops';
const result = await loadLiveDropsAction({ limit: 20 });
if (result.success) {
  const drops = result.data;
}
```

### From Local State to Store

**Before:**
```typescript
const [drops, setDrops] = useState([]);
useEffect(() => {
  fetchLiveDrops().then(setDrops);
}, []);
```

**After:**
```typescript
import { getDropsStore, subscribeToDropsStore } from '../services/drops';

function MyComponent() {
  const store = getDropsStore();
  const [drops, setDrops] = useState(store.liveDrops);
  
  useEffect(() => {
    const unsubscribe = subscribeToDropsStore((state) => {
      setDrops(state.liveDrops);
    });
    return unsubscribe;
  }, []);
  
  useEffect(() => {
    loadLiveDropsAction({ limit: 20 });
  }, []);
}
```

## Benefits

1. **Single Source of Truth**: All state in one place
2. **Consistent Error Handling**: Unified error types and handling
3. **Reduced Boilerplate**: Reusable components and factories
4. **Better Maintainability**: Clear separation of concerns
5. **Type Safety**: Full TypeScript support
6. **Testability**: Easy to test with clear interfaces
7. **Scalability**: Easy to add new operations

## Industry Standards

This architecture follows:
- **Saga Pattern**: For orchestration and error recovery
- **Redux-like Store**: For state management
- **Factory Pattern**: For action creation
- **Repository Pattern**: For data access
- **DRY Principles**: For code reusability

## Next Steps

1. Migrate existing components to use new actions
2. Add more saga steps as needed
3. Extend store with additional state as required
4. Add middleware for analytics/logging
5. Add unit tests for sagas and actions

