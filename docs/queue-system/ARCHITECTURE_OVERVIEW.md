# Queue System - Architecture Overview

> **Comprehensive architecture documentation**  
> Detailed explanation of system design, patterns, and component interactions

**Date:** January 2025  
**Version:** 2.0  
**Architecture Status:** ✅ Well-Architected

---

## 📋 Table of Contents

1. [Architecture Principles](#architecture-principles)
2. [System Architecture](#system-architecture)
3. [Component Architecture](#component-architecture)
4. [Design Patterns](#design-patterns)
5. [Data Flow](#data-flow)
6. [State Management](#state-management)
7. [Event System](#event-system)
8. [Service Layer](#service-layer)
9. [Dependency Management](#dependency-management)
10. [Extension Points](#extension-points)

---

## Architecture Principles

### 1. Single Source of Truth

All configuration, constants, and state managed in centralized locations:

- **QueueConfig**: Centralized configuration constants
- **QueueState**: Single source of truth for queue state
- **QueueContext**: Single dependency container
- **Constants Module**: No magic numbers

### 2. DRY (Don't Repeat Yourself)

Minimized code duplication through:

- **Utility Functions**: Reusable job/management utilities
- **BaseService**: Common service functionality
- **ServiceFactory**: Centralized service creation
- **OperationRegistry**: Centralized operations

### 3. Separation of Concerns

Clear boundaries between components:

- **Service Layer**: Business logic separated from state
- **State Management**: Pure state container
- **Event Management**: Decoupled event handling
- **Utility Layer**: Reusable utilities

### 4. Type Safety

100% TypeScript coverage:

- **Type Definitions**: Comprehensive type system
- **Type Guards**: Runtime type checking
- **Configuration Types**: Type-safe configuration

### 5. Extensibility

Easy to extend:

- **Middleware System**: Pluggable middleware
- **Service Factory**: Easy service creation
- **Event System**: Observable events

---

## System Architecture

### High-Level Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    Application Layer                          │
│  (Controllers, Services using QueueManager)                   │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        │ uses
                        │
┌───────────────────────▼──────────────────────────────────────┐
│                      QueueManager                              │
│                   (Singleton Pattern)                          │
│  • Manages multiple queue instances                            │
│  • Provides singleton access                                   │
│  • Handles cleanup and metrics                                 │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        │ manages
                        │
┌───────────────────────▼──────────────────────────────────────┐
│                     InMemoryQueue                              │
│              (Per Queue Instance)                              │
│  • Main queue implementation                                   │
│  • EventEmitter for events                                     │
│  • Public API surface                                          │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        │ uses
                        │
┌───────────────────────▼──────────────────────────────────────┐
│                     QueueContext                               │
│            (Dependency Container)                              │
│  • Single source of truth for dependencies                     │
│  • Centralized access to all components                        │
└───────────────────────┬──────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│ QueueState    │ │ EventManager  │ │  Services     │
│ (State)       │ │ (Events)      │ │ (Logic)       │
└───────────────┘ └───────────────┘ └───────────────┘
```

### Component Hierarchy

```
InMemoryQueue (Public API)
    └─> QueueContext (Dependency Container)
            ├─> QueueState (State Management)
            ├─> EventManager (Event Handling)
            ├─> QueueMetrics (Metrics)
            ├─> JobLifecycleService (Lifecycle Logic)
            ├─> QueueProcessingService (Processing Logic)
            ├─> JobManagementService (Management Logic)
            ├─> RateLimiter (Rate Limiting)
            └─> Options (Configuration)
```

---

## Component Architecture

### 1. InMemoryQueue (Main Queue Class)

**Responsibility:** Public API, event forwarding

**Key Methods:**
- `add()` - Add job to queue
- `process()` - Register processor
- `pause()/resume()` - Control processing
- `getStats()` - Get statistics
- `healthCheck()` - Health monitoring

**Architecture:**
```typescript
export class InMemoryQueue<T> extends EventEmitter {
  private readonly context: QueueContext<T>;
  
  // All operations delegate to context
  async add(...) {
    return this.context.management.addJob(...);
  }
}
```

### 2. QueueContext (Dependency Container)

**Responsibility:** Single source of truth for dependencies

**Components:**
- `state: QueueState` - State management
- `events: EventManager` - Event handling
- `metrics: QueueMetrics` - Metrics collection
- `lifecycle: JobLifecycleService` - Lifecycle logic
- `processing: QueueProcessingService` - Processing logic
- `management: JobManagementService` - Management logic
- `rateLimiter: RateLimiter` - Rate limiting

**Architecture:**
```typescript
export class QueueContext<T> {
  public readonly state: QueueState<T>;
  public readonly events: EventManager;
  public readonly lifecycle: JobLifecycleService<T>;
  // ... other dependencies
  
  constructor(options: QueueOptions) {
    // Create dependencies via ServiceFactory
    const deps = ServiceFactory.createDependencies<T>();
    const config = ServiceConfigFactory.createFromQueueOptions(options);
    const services = ServiceFactory.createServices<T>(deps, config);
    // ... assign to readonly properties
  }
}
```

### 3. QueueState (State Container)

**Responsibility:** State storage and retrieval

**State Components:**
- `jobs: Map<string, Job>` - All jobs
- `pendingJobs: Job[]` - Pending queue
- `processingJobs: Map<string, ProcessingJobState>` - Currently processing
- `deadLetterQueue: Job[]` - Failed jobs
- `jobResults: Map<string, JobResult>` - Job results
- `processors: Map<string, QueueProcessor>` - Job processors
- `middlewareChains: Map<string, JobMiddlewareChain>` - Middleware
- `circuitBreakers: Map<string, CircuitBreaker>` - Circuit breakers

**Architecture:**
```typescript
export class QueueState<T> {
  public readonly jobs = new Map<string, Job<T>>();
  public readonly pendingJobs: Job<T>[] = [];
  public readonly processingJobs = new Map<string, ProcessingJobState>();
  // ... other state
  
  // Accessor methods
  getJob(jobId: string): Job<T> | undefined { ... }
  addJob(job: Job<T>): void { ... }
  // ... other accessors
}
```

### 4. Service Layer

**Three Main Services:**

#### JobLifecycleService
**Responsibility:** Job lifecycle management

**Key Methods:**
- `startJob()` - Start processing
- `completeJob()` - Mark completed
- `failJob()` - Mark failed
- `timeoutJob()` - Handle timeout
- `cancelJob()` - Cancel job
- `moveToDeadLetterQueue()` - Move to DLQ

#### QueueProcessingService
**Responsibility:** Job processing execution

**Key Methods:**
- `processJobs()` - Process pending jobs
- `executeJob()` - Execute single job
- `scheduleNextProcessing()` - Schedule next cycle

#### JobManagementService
**Responsibility:** Job CRUD operations

**Key Methods:**
- `addJob()` - Create and add job
- `insertJobByPriority()` - Insert by priority
- `replayJob()` - Replay from DLQ

**Architecture:**
```typescript
export class JobLifecycleService<T> extends BaseService<T> {
  startJob(job: Job<T>, processor: QueueProcessor<T>): void {
    JobStateMachine.markProcessing(job);
    this.getState().addProcessingJob(job.id, { job });
    this.getEvents().emitJobProcessing(job);
  }
  // ... other methods
}
```

---

## Design Patterns

### 1. Singleton Pattern

**QueueManager** - Single instance managing all queues

```typescript
export class QueueManager {
  private static queues: Map<string, InMemoryQueue> = new Map();
  
  static getQueue(name: string): InMemoryQueue {
    if (!this.queues.has(name)) {
      this.queues.set(name, new InMemoryQueue());
    }
    return this.queues.get(name)!;
  }
}
```

### 2. Factory Pattern

**ServiceFactory** - Centralized service creation

```typescript
export class ServiceFactory {
  static createDependencies<T>(): ServiceDependencies<T> {
    return {
      state: new QueueState<T>(),
      events: new EventManager(),
      metrics: createEmptyMetrics(),
      rateLimiter: new RateLimiter(),
    };
  }
  
  static createServices<T>(
    deps: ServiceDependencies<T>,
    config: ServiceConfigBundle
  ): ServiceBundle<T> {
    return {
      lifecycle: new JobLifecycleService(...),
      processing: new QueueProcessingService(...),
      management: new JobManagementService(...),
    };
  }
}
```

### 3. Context Pattern

**QueueContext** - Dependency injection container

```typescript
export class QueueContext<T> {
  public readonly state: QueueState<T>;
  public readonly events: EventManager;
  public readonly lifecycle: JobLifecycleService<T>;
  // ... all dependencies accessible via context
}
```

### 4. State Machine Pattern

**JobStateMachine** - Validated state transitions

```typescript
export class JobStateMachine {
  static transition<T>(job: Job<T>, newStatus: JobStatus): void {
    if (!this.canTransition(job.status, newStatus)) {
      throw new Error('Invalid transition');
    }
    job.status = newStatus;
    // Update timestamps, clear errors, etc.
  }
}
```

### 5. Observer Pattern

**EventManager** - Event-driven architecture

```typescript
export class EventManager extends EventEmitter {
  emitJobAdded(job: Job): void {
    this.emit('job:added', job);
  }
  // ... other events
}
```

### 6. Circuit Breaker Pattern

**CircuitBreaker** - Fault tolerance

```typescript
export class CircuitBreaker {
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state.state === 'open') {
      throw new Error('Circuit open');
    }
    try {
      return await fn();
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }
}
```

### 7. Middleware Pattern

**JobMiddlewareChain** - Pluggable middleware

```typescript
export class JobMiddlewareChain<T> {
  async executeBefore(job: Job<T>): Promise<void> {
    for (const middleware of this.middleware) {
      await middleware.beforeProcess?.(job);
    }
  }
  // ... after and error middleware
}
```

---

## Data Flow

### Job Addition Flow

```
1. queue.add(type, data, options)
   │
   ├─> QueueContext.rateLimiter.checkRateLimit()
   │   └─> Rate limit check
   │
   ├─> JobManagementService.addJob()
   │   ├─> JobFactory.createJob() - Create job object
   │   ├─> ValidationHelper.validateJobData() - Validate
   │   ├─> QueueState.addJob() - Add to state
   │   ├─> QueueState.addPendingJob() - Add to pending queue
   │   └─> EventManager.emitJobAdded() - Emit event
   │
   └─> QueueProcessingService.processJobs() - Start processing
```

### Job Processing Flow

```
1. QueueProcessingService.processJobs()
   │
   ├─> Check: pending jobs > 0 && processing < concurrency
   │
   ├─> QueueState.shiftNextPendingJob() - Get next job
   │
   ├─> JobScheduler.shouldSchedule() - Check if scheduled
   │   └─> If scheduled: reschedule and continue
   │
   ├─> JobLifecycleService.startJob()
   │   ├─> JobStateMachine.markProcessing()
   │   ├─> QueueState.addProcessingJob()
   │   └─> EventManager.emitJobProcessing()
   │
   ├─> QueueProcessingService.executeJob()
   │   ├─> Middleware.executeBefore()
   │   ├─> TimeoutManager.setJobTimeout()
   │   ├─> CircuitBreaker.execute() or processor.process()
   │   ├─> Middleware.executeAfter() or executeOnError()
   │   │
   │   ├─> Success: JobLifecycleService.completeJob()
   │   │   ├─> JobStateMachine.markCompleted()
   │   │   ├─> Update metrics
   │   │   └─> EventManager.emitJobCompleted()
   │   │
   │   └─> Failure: JobLifecycleService.failJob()
   │       ├─> Check retry: RetryManager.scheduleRetry()
   │       ├─> Or: JobLifecycleService.moveToDeadLetterQueue()
   │       └─> EventManager.emitJobFailed()
   │
   └─> Continue processing or schedule next cycle
```

### Retry Flow

```
1. Job fails
   │
   ├─> Check: job.attempts < job.maxAttempts
   │
   ├─> RetryManager.calculateRetryDelay()
   │   └─> Exponential backoff calculation
   │
   ├─> JobStateMachine.markRetrying()
   │
   ├─> JobScheduler.scheduleRetry()
   │   └─> Set scheduledAt = now + delay
   │
   └─> Re-insert into pending queue (by priority)
```

---

## State Management

### State Structure

```typescript
QueueState {
  jobs: Map<string, Job>              // All jobs (indexed by ID)
  pendingJobs: Job[]                  // Priority-sorted pending queue
  processingJobs: Map<string, ProcessingJobState>  // Currently processing
  deadLetterQueue: Job[]              // Failed jobs
  jobResults: Map<string, JobResult>  // Job results
  processors: Map<string, QueueProcessor>  // Job processors
  middlewareChains: Map<string, JobMiddlewareChain>  // Middleware
  circuitBreakers: Map<string, CircuitBreaker>  // Circuit breakers
  deduplicationCache: Map<string, DeduplicationEntry>  // Dedup cache
  batchQueues: Map<string, BatchQueueState>  // Batch queues
  rateLimitState: RateLimitState | null  // Rate limit state
}
```

### State Transitions

```
Job Lifecycle States:
  PENDING → PROCESSING → COMPLETED
                ↓
             FAILED → RETRYING → PENDING
                ↓
           TIMEOUT → PENDING (replay)
                ↓
          CANCELLED (terminal)
```

**State Machine Rules:**
- All transitions validated via `JobStateMachine.canTransition()`
- Invalid transitions throw errors
- Timestamps updated on state changes
- Errors cleared on non-error states

---

## Event System

### Event Types

```typescript
QUEUE_EVENTS = {
  JOB_ADDED: 'job:added',
  JOB_PROCESSING: 'job:processing',
  JOB_PROGRESS: 'job:progress',
  JOB_COMPLETED: 'job:completed',
  JOB_FAILED: 'job:failed',
  JOB_TIMEOUT: 'job:timeout',
  JOB_RETRYING: 'job:retrying',
  JOB_CANCELLED: 'job:cancelled',
  JOB_DEADLETTER: 'job:deadletter',
  QUEUE_PAUSED: 'queue:paused',
  QUEUE_RESUMED: 'queue:resumed',
}
```

### Event Flow

```
1. Component emits event via EventManager
   │
   ├─> EventManager.emitJobAdded(job)
   │   └─> this.emit('job:added', job)
   │
   └─> InMemoryQueue.setupEventForwarding()
       └─> Forwards to InMemoryQueue EventEmitter
           └─> External listeners can subscribe
```

---

## Dependency Management

### Dependency Injection via Context

```typescript
// All dependencies accessed through context
context.state          // QueueState
context.events         // EventManager
context.metrics        // QueueMetrics
context.lifecycle      // JobLifecycleService
context.processing     // QueueProcessingService
context.management     // JobManagementService
context.rateLimiter    // RateLimiter
context.options        // Configuration
```

### Service Creation

```typescript
// ServiceFactory creates all services
const dependencies = ServiceFactory.createDependencies<T>();
const config = ServiceConfigFactory.createFromQueueOptions(options);
const services = ServiceFactory.createServices<T>(dependencies, config);

// Services depend on:
// - State (QueueState)
// - Events (EventManager)
// - Metrics (QueueMetrics)
// - Config (ServiceConfigBundle)
```

---

## Extension Points

### 1. Middleware

```typescript
queue.process('job-type', processor, [
  loggingMiddleware(),
  timingMiddleware(),
  customMiddleware(),
]);
```

### 2. Custom Processors

```typescript
class MyProcessor implements QueueProcessor<MyData> {
  async process(job: Job<MyData>): Promise<void> {
    // Custom processing logic
  }
}
```

### 3. Custom Configuration

```typescript
const queue = QueueManager.getQueue('my-queue', {
  concurrency: 5,
  maxAttempts: 5,
  circuitBreaker: { ... },
  // ... custom options
});
```

### 4. Event Listeners

```typescript
queue.on('job:completed', (job) => {
  // Custom handling
});
```

---

## Summary

### Architecture Strengths

1. ✅ **Clear Separation** - Service layer separates logic from state
2. ✅ **Single Source of Truth** - QueueContext centralizes dependencies
3. ✅ **Type Safety** - 100% TypeScript coverage
4. ✅ **Extensibility** - Middleware, events, processors easily extended
5. ✅ **Testability** - Components can be tested in isolation
6. ✅ **Maintainability** - DRY principles, centralized configuration

### Design Patterns Used

1. ✅ Singleton (QueueManager)
2. ✅ Factory (ServiceFactory)
3. ✅ Context (QueueContext)
4. ✅ State Machine (JobStateMachine)
5. ✅ Observer (EventManager)
6. ✅ Circuit Breaker (CircuitBreaker)
7. ✅ Middleware (JobMiddlewareChain)

---

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Next Review:** Quarterly or on architectural changes

