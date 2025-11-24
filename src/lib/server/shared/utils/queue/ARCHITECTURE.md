# Queue System Architecture

> **Centralized, DRY, and Maintainable**  
> Single source of truth for improved clarity and understanding

## Overview

The queue system follows industry best practices with a centralized architecture that eliminates duplication, reduces boilerplate, and provides a single source of truth for all configuration and constants.

## Architecture Principles

### 1. Single Source of Truth

All configuration, constants, and defaults are centralized in `config/QueueConfig.ts`:

- **DEFAULT_QUEUE_CONFIG** - Default queue options
- **TIMING** - All timing constants (intervals, timeouts, etc.)
- **ERROR_MESSAGES** - Centralized error messages
- **QUEUE_EVENTS** - Event name constants
- **HEALTH_THRESHOLDS** - Health check thresholds
- **mergeQueueOptions()** - Configuration merging utility

**Benefits:**
- No magic numbers scattered throughout code
- Easy to update defaults in one place
- Consistent error messages across the system
- Type-safe configuration

### 2. DRY (Don't Repeat Yourself)

Utility functions in `utils/` directory eliminate code duplication:

- **JobFactory.ts** - Job creation and manipulation
  - `createJob()` - Centralized job creation
  - `resetJobForReplay()` - Job state reset
  - `calculateJobDuration()` - Duration calculation
  - `calculateWaitTime()` - Wait time calculation

- **JobValidator.ts** - Job validation logic
  - `canProcessJob()` - Validate job can be processed
  - `isScheduledForFuture()` - Check if scheduled
  - `canRetryJob()` - Check if job can be retried

- **MetricsCalculator.ts** - Metrics computation
  - `calculateStats()` - Calculate queue statistics
  - `updateMetricsOnCompletion()` - Update on success
  - `updateMetricsOnFailure()` - Update on failure
  - `updateConcurrencyMetrics()` - Update concurrency
  - `createEmptyMetrics()` - Initialize metrics

- **EventEmitterHelper.ts** - Event handling utilities
  - `emitJobEvent()` - Consistent event emission
  - `setupStandardEventListeners()` - Event listener setup

**Benefits:**
- Reusable functions reduce code duplication
- Easier to test individual components
- Consistent behavior across the system
- Reduced maintenance burden

### 3. Clear Separation of Concerns

```
queue/
├── config/          # Configuration & constants
├── utils/           # Utility functions
├── middleware/      # Middleware system
├── jobs/            # Job processors
├── InMemoryQueue.ts # Core queue implementation
├── QueueManager.ts  # Queue manager (singleton)
└── types.ts         # Type definitions
```

Each module has a single, well-defined responsibility.

### 4. Type Safety

- **JobAddOptions** - Type-safe job addition options
- **ProcessingJobState** - Processing state interface
- **BatchQueueState** - Batch queue state interface
- **DeduplicationEntry** - Deduplication cache entry

All types are centralized in `types.ts` for consistency.

## Usage Examples

### Using Centralized Configuration

```typescript
import {
  QueueManager,
  TIMING,
  CIRCUIT_BREAKER_DEFAULTS,
  BATCH_DEFAULTS,
} from './shared/utils/queue';

const queue = QueueManager.getQueue('my-queue', {
  // Use centralized constants
  defaultTimeout: TIMING.JOB_CLEANUP_MAX_AGE,
  circuitBreaker: CIRCUIT_BREAKER_DEFAULTS,
  batchOptions: BATCH_DEFAULTS,
});
```

### Using Utility Functions

```typescript
import {
  createJob,
  calculateJobDuration,
  canProcessJob,
} from './shared/utils/queue';

// Create job
const job = createJob('job-type', data, options);

// Validate
const validation = canProcessJob(job, processorExists);
if (!validation.valid) {
  throw new Error(validation.error);
}

// Calculate duration
const duration = calculateJobDuration(job);
```

### Using Centralized Error Messages

```typescript
import { ERROR_MESSAGES } from './shared/utils/queue';

throw new Error(ERROR_MESSAGES.QUEUE_FULL(maxSize, current));
throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
```

## Benefits Summary

### Maintainability
- ✅ Single source of truth for configuration
- ✅ Reduced code duplication
- ✅ Clear separation of concerns
- ✅ Easy to locate and update code

### Clarity
- ✅ Self-documenting code structure
- ✅ Consistent naming conventions
- ✅ Centralized constants (no magic numbers)
- ✅ Type-safe interfaces

### DRY Principles
- ✅ Reusable utility functions
- ✅ No repeated logic
- ✅ Consistent error handling
- ✅ Unified metrics calculation

### Industry Standards
- ✅ Follows patterns from BullMQ, AWS SQS, Google Cloud Tasks
- ✅ Circuit breaker pattern (Netflix Hystrix)
- ✅ Middleware pattern (Express.js)
- ✅ Dead letter queue (RabbitMQ, AWS SQS)

## Migration Guide

The refactored code maintains **100% backward compatibility**. Existing code continues to work without changes:

```typescript
// Old code still works
const queue = QueueManager.getQueue('my-queue');
await queue.add('job-type', data);
```

New features are opt-in and use the centralized utilities:

```typescript
// New code can use centralized utilities
import { TIMING, ERROR_MESSAGES } from './shared/utils/queue';
```

## File Structure

```
queue/
├── config/
│   └── QueueConfig.ts          # ⭐ Single source of truth
├── utils/
│   ├── CircuitBreaker.ts
│   ├── JobFactory.ts           # ⭐ Job utilities
│   ├── JobValidator.ts         # ⭐ Validation utilities
│   ├── MetricsCalculator.ts   # ⭐ Metrics utilities
│   └── EventEmitterHelper.ts
├── middleware/
│   └── JobMiddleware.ts
├── jobs/
│   └── TraitGenerationJob.ts
├── InMemoryQueue.ts            # ⭐ Core implementation
├── QueueManager.ts             # ⭐ Queue manager
├── types.ts                    # ⭐ Type definitions
├── index.ts                    # ⭐ Public API
├── ARCHITECTURE.md             # This file
└── ADVANCED_IMPROVEMENTS.md    # Feature documentation
```

## Best Practices

1. **Always use centralized constants** - Don't hardcode values
2. **Use utility functions** - Don't duplicate logic
3. **Follow type definitions** - Use provided types
4. **Check configuration** - Use `mergeQueueOptions()` for defaults
5. **Use error messages** - Import from `ERROR_MESSAGES`

---

**Last Updated:** January 2025  
**Status:** ✅ Production Ready  
**Architecture:** ✅ Centralized & DRY

