# Queue System - Architecture Overview

> **Comprehensive architecture documentation**  
> Detailed explanation of system design, patterns, and component interactions

**Last Updated:** January 2025 | **Version:** 2.0 | **Status:** ✅ Well-Architected

---

## 🚀 Quick Navigation

**Related Documents:**
- 📘 [README.md](./README.md) - Main entry point
- 📘 [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current status
- 📙 [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) - Architecture constraints
- 📗 [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Production assessment

**Quick Links:**
- [Architecture Principles](#architecture-principles) - Design principles
- [System Architecture](#system-architecture) - High-level design
- [Component Architecture](#component-architecture) - Component details
- [Design Patterns](#design-patterns) - Patterns used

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

**Responsibility:** Public API surface, event forwarding, facade pattern implementation

**Key Methods:**
- `add(type, data, options?)` - Add job to queue with rate limiting
- `process(type, processor, middleware?)` - Register processor with optional middleware
- `pause()/resume()` - Control queue processing state
- `getStats()` - Get real-time queue statistics
- `getMetrics()` - Get detailed performance metrics
- `healthCheck()` - Health monitoring with issue detection
- `getJob(jobId)` - Retrieve job by ID
- `cancel(jobId)` - Cancel pending/processing job
- `cleanup(maxAge?)` - Remove old completed/failed jobs
- `stop()` - Graceful shutdown with job completion wait

**Technical Implementation:**
```typescript
export class InMemoryQueue<T = any> extends EventEmitter {
  // Centralized context - single source of truth
  private readonly context: QueueContext<T>;

  constructor(options: QueueOptions = {}) {
    super();
    // Initialize context with merged options
    this.context = new QueueContext<T>(options);
    // Forward EventManager events to EventEmitter
    this.setupEventForwarding();
  }

  // Rate limiting checked before job addition
  async add(type: string, data: T, options?: JobAddOptions): Promise<string> {
    // Rate limit enforcement
    if (this.context.options.rateLimit && 
        !this.context.rateLimiter.checkRateLimit(this.context.options.rateLimit)) {
      throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
    }
    
    // Delegate to management service
    const jobId = await this.context.management.addJob(type, data, options, this.context.options);
    
    // Trigger processing if not already running
    this.startProcessing();
    
    return jobId;
  }

  // Processor registration with middleware and circuit breaker setup
  process(type: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void {
    this.context.state.processors.set(type, processor);
    
    // Initialize middleware chain if provided
    if (middleware && middleware.length > 0) {
      const chain = new JobMiddlewareChain<T>();
      middleware.forEach(mw => chain.use(mw));
      this.context.state.middlewareChains.set(type, chain);
    }
    
    // Initialize circuit breaker if configured
    if (this.context.options.circuitBreaker) {
      this.context.state.circuitBreakers.set(type, new CircuitBreaker({
        failureThreshold: this.context.options.circuitBreaker.failureThreshold,
        resetTimeout: this.context.options.circuitBreaker.resetTimeout,
      }));
    }
    
    this.startProcessing();
  }

  // Private processing trigger
  private startProcessing(): void {
    if (this.context.state.isProcessing || this.context.state.isPaused) return;
    
    this.context.state.isProcessing = true;
    this.context.processing.processJobs().then(() => {
      this.context.state.isProcessing = false;
      // Continue if more jobs pending
      if (this.context.state.getPendingCount() > 0) {
        this.context.processing.scheduleNextProcessing();
      }
    }).catch(error => {
      this.context.state.isProcessing = false;
      logger.error('Error in processing loop', { error });
    });
  }
}
```

**Event Forwarding Mechanism:**
The `InMemoryQueue` forwards events from the internal `EventManager` to its own `EventEmitter` interface, allowing external listeners to subscribe to queue events:

```typescript
private setupEventForwarding(): void {
  const eventNames = [
    'job:added', 'job:processing', 'job:progress', 'job:completed',
    'job:failed', 'job:timeout', 'job:retrying', 'job:cancelled',
    'job:deadletter', 'queue:paused', 'queue:resumed',
  ] as const;
  
  eventNames.forEach(eventName => {
    this.context.events.on(eventName, (...args: any[]) => {
      this.emit(eventName, ...args);
    });
  });
}
```

### 2. QueueContext (Dependency Container)

**Responsibility:** Centralized dependency injection container, single source of truth for all queue components

**Design Pattern:** Context Pattern + Dependency Injection

**Components:**
- `state: QueueState<T>` - Centralized state management
- `events: EventManager` - Event handling and emission
- `metrics: QueueMetrics` - Performance metrics collection
- `options: MergedQueueOptions` - Merged configuration with defaults
- `lifecycle: JobLifecycleService<T>` - Job lifecycle state transitions
- `processing: QueueProcessingService<T>` - Job execution logic
- `management: JobManagementService<T>` - Job CRUD operations
- `rateLimiter: RateLimiter` - Rate limiting enforcement

**Technical Implementation:**
```typescript
export class QueueContext<T = any> {
  // Core state and event management (readonly after construction)
  public readonly state: QueueState<T>;
  public readonly events: EventManager;
  public readonly metrics: QueueMetrics;
  public readonly options: ReturnType<typeof mergeQueueOptions>;
  
  // Service layer (business logic)
  public readonly lifecycle: JobLifecycleService<T>;
  public readonly processing: QueueProcessingService<T>;
  public readonly management: JobManagementService<T>;
  
  // Feature managers
  public readonly rateLimiter: RateLimiter;

  constructor(options: QueueOptions = {}) {
    // Step 1: Merge user options with defaults
    this.options = mergeQueueOptions(options);
    
    // Step 2: Create core dependencies via ServiceFactory
    const dependencies: ServiceDependencies<T> = ServiceFactory.createDependencies<T>();
    
    // Step 3: Assign dependencies
    this.state = dependencies.state;
    this.events = dependencies.events;
    this.metrics = dependencies.metrics;
    this.rateLimiter = dependencies.rateLimiter;

    // Step 4: Create service configuration from queue options
    const serviceConfig = ServiceConfigFactory.createFromQueueOptions(this.options);

    // Step 5: Create service layer via ServiceFactory
    const services: ServiceBundle<T> = ServiceFactory.createServices<T>(
      dependencies,
      serviceConfig
    );
    
    // Step 6: Assign services
    this.lifecycle = services.lifecycle;
    this.processing = services.processing;
    this.management = services.management;

    // Step 7: Validate service creation
    if (!ServiceFactory.validateServices(services)) {
      throw new Error('Failed to initialize queue services');
    }
  }

  // Accessor for advanced usage
  getComponents() {
    return {
      state: this.state,
      events: this.events,
      metrics: this.metrics,
      options: this.options,
      lifecycle: this.lifecycle,
      processing: this.processing,
      management: this.management,
      rateLimiter: this.rateLimiter,
    };
  }

  // Resource cleanup
  cleanup(): void {
    this.state.clear();
    this.rateLimiter.reset();
    this.events.removeAllListeners();
  }
}
```

**ServiceFactory Pattern:**
The `ServiceFactory` provides centralized service creation with proper dependency wiring:

```typescript
// Creates core dependencies (stateless)
static createDependencies<T>(): ServiceDependencies<T> {
  return {
    state: new QueueState<T>(),
    events: new EventManager(),
    metrics: this.createEmptyMetrics(),
    rateLimiter: new RateLimiter(),
  };
}

// Creates service layer with dependencies (stateful)
static createServices<T>(
  dependencies: ServiceDependencies<T>,
  config: ServiceConfigBundle
): ServiceBundle<T> {
  const { state, events, metrics } = dependencies;
  
  // Lifecycle service (no dependencies on other services)
  const lifecycle = new JobLifecycleService<T>(state, events, metrics, config.lifecycle);
  
  // Processing service (depends on lifecycle)
  const processing = new QueueProcessingService<T>(
    state, events, lifecycle, metrics, config.processing
  );
  
  // Management service (independent)
  const management = new JobManagementService<T>(state, events, metrics, config.management);
  
  return { lifecycle, processing, management };
}
```

**Benefits:**
- ✅ Single source of truth for all dependencies
- ✅ Type-safe dependency access
- ✅ Easy testing (can inject mocks)
- ✅ Centralized configuration management
- ✅ Clear dependency graph

### 3. QueueState (State Container)

**Responsibility:** Centralized state management following Redux/Flux principles

**Design Pattern:** State Container Pattern

**State Components:**

**Core Job Storage:**
- `jobs: Map<string, Job<T>>` - Master job registry (indexed by ID)
- `pendingJobs: Job<T>[]` - Priority-sorted pending queue (array)
- `processingJobs: Map<string, ProcessingJobState>` - Currently executing jobs
- `deadLetterQueue: Job<T>[]` - Failed jobs beyond retry attempts
- `jobResults: Map<string, JobResult>` - Job execution results cache

**Processor & Middleware:**
- `processors: Map<string, QueueProcessor<T>>` - Registered job processors (by type)
- `middlewareChains: Map<string, JobMiddlewareChain<T>>` - Middleware chains (by type)
- `circuitBreakers: Map<string, CircuitBreaker>` - Circuit breakers (by type)

**Feature-Specific State:**
- `deduplicationCache: Map<string, DeduplicationEntry>` - Job deduplication cache
- `batchQueues: Map<string, BatchQueueState>` - Batch processing queues
- `rateLimitState: RateLimitState | null` - Current rate limit window state

**Processing Control:**
- `isProcessing: boolean` - Processing loop active flag
- `processingInterval: NodeJS.Timeout | null` - Scheduled processing timer
- `isPaused: boolean` - Queue pause state flag

**Technical Implementation:**
```typescript
export class QueueState<T = any> {
  // Core job storage - Maps provide O(1) lookup
  public readonly jobs = new Map<string, Job<T>>();
  public readonly pendingJobs: Job<T>[] = []; // Array for priority sorting
  public readonly processingJobs = new Map<string, ProcessingJobState>();
  public readonly deadLetterQueue: Job<T>[] = [];
  public readonly jobResults = new Map<string, any>();

  // Processor and middleware storage - indexed by job type
  public readonly processors = new Map<string, QueueProcessor<T>>();
  public readonly middlewareChains = new Map<string, JobMiddlewareChain<T>>();
  public readonly circuitBreakers = new Map<string, CircuitBreaker>();

  // Feature-specific state
  public readonly deduplicationCache = new Map<string, DeduplicationEntry>();
  public readonly batchQueues = new Map<string, BatchQueueState>();
  public rateLimitState: RateLimitState | null = null;

  // Processing control state
  public isProcessing: boolean = false;
  public processingInterval: NodeJS.Timeout | null = null;
  public isPaused: boolean = false;

  // Job accessors with type safety
  getJob(jobId: string): Job<T> | undefined {
    return this.jobs.get(jobId);
  }

  addJob(job: Job<T>): void {
    this.jobs.set(job.id, job);
  }

  removeJob(jobId: string): boolean {
    return this.jobs.delete(jobId);
  }

  getAllJobs(): Job<T>[] {
    return Array.from(this.jobs.values());
  }

  getJobsByStatus(status: JobStatus): Job<T>[] {
    return this.getAllJobs().filter(job => job.status === status);
  }

  // Pending queue operations (FIFO with priority)
  getPendingCount(): number {
    return this.pendingJobs.length;
  }

  addPendingJob(job: Job<T>): void {
    this.pendingJobs.push(job);
  }

  shiftNextPendingJob(): Job<T> | undefined {
    return this.pendingJobs.shift(); // O(n) but maintains order
  }

  // Processing job operations
  getProcessingCount(): number {
    return this.processingJobs.size;
  }

  addProcessingJob(jobId: string, state: ProcessingJobState): void {
    this.processingJobs.set(jobId, state);
  }

  removeProcessingJob(jobId: string): ProcessingJobState | undefined {
    const state = this.processingJobs.get(jobId);
    if (state) {
      this.processingJobs.delete(jobId);
    }
    return state;
  }

  // Dead letter queue operations
  addToDeadLetterQueue(job: Job<T>): void {
    this.deadLetterQueue.push(job);
  }

  // Complete state reset (for testing/cleanup)
  clear(): void {
    this.jobs.clear();
    this.pendingJobs.length = 0;
    this.processingJobs.clear();
    this.deadLetterQueue.length = 0;
    this.jobResults.clear();
    this.processors.clear();
    this.middlewareChains.clear();
    this.circuitBreakers.clear();
    this.deduplicationCache.clear();
    this.batchQueues.clear();
    this.rateLimitState = null;
    this.isProcessing = false;
    if (this.processingInterval) {
      clearTimeout(this.processingInterval);
      this.processingInterval = null;
    }
    this.isPaused = false;
  }
}
```

**State Access Patterns:**
- **Read Operations:** Direct property access (no mutations)
- **Write Operations:** Methods encapsulate state mutations
- **Thread Safety:** Single-threaded Node.js execution (no race conditions)
- **Memory Management:** Jobs removed via `cleanup()` method

### 4. Service Layer

**Design Pattern:** Service Layer Pattern with BaseService Template Method

**Three Main Services:**
All services extend `BaseService<T>` which provides:
- Unified logging (debug, info, warn, error)
- Metrics management (increment, update)
- Error handling (safeExecute, safeExecuteSync, executeWithRetry)
- State/Events/Metrics accessors
- Config accessors

#### JobLifecycleService
**Responsibility:** Job lifecycle state transitions and event emission

**Key Methods:**

**State Transitions:**
- `startJob(job, processor)` - Transition PENDING→PROCESSING, add to processingJobs
- `completeJob(job, result)` - Transition PROCESSING→COMPLETED, update metrics, store result
- `failJob(job, error, shouldRetry)` - Handle failure, retry logic, or move to DLQ
- `timeoutJob(job, timeout)` - Transition PROCESSING→TIMEOUT, emit timeout event
- `cancelJob(job)` - Transition any→CANCELLED, remove from queues
- `moveToDeadLetterQueue(job)` - Move failed job to DLQ, emit DLQ event
- `replayJob(job)` - Reset job from DLQ for replay (FAILED→PENDING)

**Technical Implementation:**
```typescript
export class JobLifecycleService<T = any> extends BaseService<T> {
  startJob(job: Job<T>, processor: QueueProcessor<T>): void {
    // Validate job can be processed
    const validation = canProcessJob(job, true);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // State machine transition with validation
    JobStateMachine.markProcessing(job);
    job.attempts += 1;

    // Add to processing state (tracks timeout)
    this.getState().addProcessingJob(job.id, { job });

    // Emit processing event
    this.getEvents().emitJobProcessing(job);
  }

  completeJob(job: Job<T>, result: any): void {
    // State machine transition
    JobStateMachine.markCompleted(job);

    // Remove from processing (clear timeout)
    this.getState().removeProcessingJob(job.id);

    // Calculate duration for metrics
    const duration = calculateJobDuration(job);

    // Update metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnCompletion(metrics, job, duration);
    });

    // Store result for retrieval
    this.getState().jobResults.set(job.id, {
      jobId: job.id,
      success: true,
      data: result,
      duration,
      completedAt: job.completedAt,
    });

    // Emit completion event
    this.getEvents().emitJobCompleted(job);
  }

  failJob(job: Job<T>, error: string, shouldRetry: boolean): void {
    // Remove from processing and clear timeout
    OperationRegistry.removeFromProcessing(job.id, this.getState());

    // Update failure metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnFailure(metrics);
    });

    // Retry logic or permanent failure
    if (shouldRetry && canRetryJob(job)) {
      this.retryJob(job, error); // Transition to RETRYING
    } else {
      JobStateMachine.markFailed(job, error);
      this.getEvents().emitJobFailed(job);
    }
  }
}
```

#### QueueProcessingService
**Responsibility:** Job execution orchestration, concurrency control, middleware execution

**Key Methods:**
- `processJobs()` - Main processing loop with concurrency control
- `executeJob(job, processor)` - Execute single job with middleware, timeout, circuit breaker
- `scheduleNextProcessing()` - Schedule deferred processing cycle

**Technical Implementation:**
```typescript
export class QueueProcessingService<T = any> extends BaseService<T> {
  // Main processing loop
  async processJobs(): Promise<void> {
    const state = this.getState();
    
    // Process while pending jobs exist and under concurrency limit
    while (
      state.getPendingCount() > 0 &&
      state.getProcessingCount() < this.processingConfig.concurrency
    ) {
      const job = state.shiftNextPendingJob();
      if (!job) break;

      // Check if scheduled for future
      if (JobScheduler.shouldSchedule(job)) {
        JobScheduler.scheduleJob(job, state, () => this.processJobs());
        continue;
      }

      // Get processor
      const processor = state.processors.get(job.type);
      const validation = canProcessJob(job, !!processor);
      
      if (!validation.valid) {
        this.lifecycle.failJob(job, validation.error || 'No processor', false);
        continue;
      }

      // Start lifecycle
      this.lifecycle.startJob(job, processor!);
      
      // Execute asynchronously (don't await - allows concurrent processing)
      this.executeJob(job, processor!).catch(error => {
        this.logError('Error processing job', { jobId: job.id, error });
      });
    }

    // Update concurrency metrics
    this.updateMetrics((metrics) => {
      updateConcurrencyMetrics(metrics, state.getProcessingCount());
    });
  }

  // Execute single job with full feature set
  private async executeJob(job: Job<T>, processor: QueueProcessor<T>): Promise<void> {
    const state = this.getState();
    const middlewareChain = state.middlewareChains.get(job.type);

    // Execute before middleware
    if (middlewareChain) {
      try {
        await middlewareChain.executeBefore(job);
      } catch (error) {
        this.lifecycle.failJob(job, error.message, false);
        return;
      }
    }

    // Set timeout
    const timeout = job.timeout || this.processingConfig.defaultTimeout;
    const processingState = state.getProcessingJob(job.id);
    TimeoutManager.setJobTimeout(job, timeout, () => {
      this.lifecycle.timeoutJob(job, timeout);
      this.handleJobTimeout(job, processor);
    }, processingState);

    // Get circuit breaker
    const circuitBreaker = state.circuitBreakers.get(job.type);
    let result: any;

    try {
      // Execute with circuit breaker or directly
      if (circuitBreaker) {
        result = await circuitBreaker.execute(
          () => processor.process(job),
          () => {
            this.incrementMetric('circuitBreakerTrips');
          }
        );
      } else {
        result = await processor.process(job);
      }

      // Clear timeout
      TimeoutManager.clearJobTimeout(processingState);

      // Complete job
      this.lifecycle.completeJob(job, result);

      // Execute after middleware
      if (middlewareChain) {
        await middlewareChain.executeAfter(job, result);
      }

      // Continue processing
      await this.processJobs();

    } catch (error) {
      // Clear timeout
      TimeoutManager.clearJobTimeout(processingState);

      // Execute error middleware
      if (middlewareChain && error instanceof Error) {
        await middlewareChain.executeOnError(job, error);
      }

      // Handle failure (retry or DLQ)
      const shouldRetry = job.attempts < job.maxAttempts;
      this.lifecycle.failJob(job, error.message, shouldRetry);

      if (shouldRetry) {
        // Schedule retry with exponential backoff
        const delay = RetryManager.calculateRetryDelay(job, {
          retryBackoff: this.processingConfig.retryBackoff,
          retryDelay: this.processingConfig.retryDelay,
        });
        RetryManager.scheduleRetry(job, delay, state, () => this.processJobs());
      } else {
        this.lifecycle.moveToDeadLetterQueue(job);
      }

      // Continue processing
      await this.processJobs();
    }
  }
}
```

#### JobManagementService
**Responsibility:** Job creation, deduplication, priority queue management, batch processing

**Key Methods:**
- `addJob(type, data, options, defaults)` - Create job with validation, deduplication, backpressure
- `insertJobByPriority(job)` - Insert into priority-sorted pending queue
- `handleDeduplication(type, data, options)` - Check and handle duplicate jobs
- `addToBatch(type, job)` - Add to batch queue, process when full/timeout
- `sortPendingJobs()` - Sort pending queue by priority (desc) and creation time (asc)

**Technical Implementation:**
```typescript
export class JobManagementService<T = any> extends BaseService<T> {
  async addJob(
    type: string,
    data: T,
    options?: JobAddOptions,
    queueDefaults?: any
  ): Promise<string> {
    const state = this.getState();
    
    // Backpressure check
    if (this.managementConfig.maxQueueSize && 
        state.getPendingCount() >= this.managementConfig.maxQueueSize) {
      throw new Error(ERROR_MESSAGES.QUEUE_FULL(...));
    }

    // Deduplication check
    const existingJobId = await this.handleDeduplication(type, data, options);
    if (existingJobId) {
      return existingJobId;
    }

    // Create new job
    const job = createJob(type, data, options, queueDefaults);
    state.addJob(job);

    // Store deduplication key
    if (this.managementConfig.deduplication?.enabled) {
      const dedupKey = options?.deduplicationKey || 
                       this.generateDeduplicationKey(type, data);
      state.deduplicationCache.set(dedupKey, {
        jobId: job.id,
        expiresAt: new Date(Date.now() + (this.managementConfig.deduplication?.ttl || TIMING.DEDUPLICATION_TTL)),
      });
    }

    // Enqueue (batch or priority)
    if (this.managementConfig.batchOptions) {
      this.addToBatch(type, job);
    } else {
      this.insertJobByPriority(job);
    }

    // Emit event
    this.getEvents().emitJobAdded(job);
    
    return job.id;
  }

  // Priority queue insertion (sorted by priority desc, then creation time asc)
  insertJobByPriority(job: Job<T>): void {
    const state = this.getState();
    
    // Check if scheduled for future
    const scheduledTimeout = JobScheduler.scheduleJob(job, state, () => {
      this.sortPendingJobs();
    });
    
    if (scheduledTimeout) {
      return; // Scheduled, not in pending queue yet
    }

    state.addPendingJob(job);
    this.sortPendingJobs();
  }

  private sortPendingJobs(): void {
    const state = this.getState();
    state.pendingJobs.sort((a, b) => {
      // First by priority (higher first)
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // Then by creation time (older first - FIFO within priority)
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
  }
}
```

**BaseService Template Methods:**
All services inherit common functionality:
```typescript
export abstract class BaseService<T = any> {
  // Logging methods (with service name prefix)
  protected logDebug(message, context?): void
  protected logInfo(message, context?): void
  protected logWarn(message, context?): void
  protected logError(message, context?): void

  // Metrics management
  protected updateMetrics(updater: (metrics) => void): void
  protected incrementMetric(metric, amount?): void

  // Safe execution with error handling
  protected async safeExecute<R>(operation, errorContext): Promise<OperationResult<R>>
  protected safeExecuteSync<R>(operation, errorContext): OperationResult<R>
  protected async executeWithRetry<R>(operation, options): Promise<OperationResult<R>>

  // Accessors
  protected getState(): QueueState<T>
  protected getEvents(): EventManager
  protected getMetrics(): QueueMetrics
  protected getConfig(): BaseServiceConfig

  // Utilities
  protected sleep(ms): Promise<void>
  protected validateJobExists(jobId): Job<T> | null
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

**JobStateMachine** - Validated state transitions with timestamp management

**State Transition Matrix:**

| From State | To States (Allowed) |
|------------|---------------------|
| `PENDING` | `PROCESSING`, `CANCELLED` |
| `PROCESSING` | `COMPLETED`, `FAILED`, `TIMEOUT`, `CANCELLED`, `RETRYING` |
| `RETRYING` | `PENDING`, `CANCELLED` |
| `COMPLETED` | *(terminal - no transitions)* |
| `FAILED` | `PENDING` (replay only) |
| `TIMEOUT` | `PENDING` (replay only) |
| `CANCELLED` | *(terminal - no transitions)* |

**Technical Implementation:**
```typescript
export class JobStateMachine {
  // Valid state transitions matrix
  private static readonly VALID_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
    [JobStatus.PENDING]: [JobStatus.PROCESSING, JobStatus.CANCELLED],
    [JobStatus.PROCESSING]: [
      JobStatus.COMPLETED, 
      JobStatus.FAILED, 
      JobStatus.TIMEOUT, 
      JobStatus.CANCELLED, 
      JobStatus.RETRYING
    ],
    [JobStatus.RETRYING]: [JobStatus.PENDING, JobStatus.CANCELLED],
    [JobStatus.COMPLETED]: [], // Terminal state
    [JobStatus.FAILED]: [JobStatus.PENDING], // Can be replayed
    [JobStatus.TIMEOUT]: [JobStatus.PENDING], // Can be replayed
    [JobStatus.CANCELLED]: [], // Terminal state
  };

  // Validate transition before executing
  static canTransition(from: JobStatus, to: JobStatus): boolean {
    return VALID_TRANSITIONS[from]?.includes(to) ?? false;
  }

  // Execute state transition with validation and side effects
  static transition<T>(job: Job<T>, newStatus: JobStatus, error?: string): void {
    // Validate transition
    if (!this.canTransition(job.status, newStatus)) {
      throw new Error(
        `Invalid state transition from ${job.status} to ${newStatus} for job ${job.id}`
      );
    }

    const oldStatus = job.status;
    job.status = newStatus;
    const now = new Date();

    // Update timestamps based on new state
    switch (newStatus) {
      case JobStatus.PROCESSING:
        job.startedAt = now;
        break;
      case JobStatus.COMPLETED:
        job.completedAt = now;
        job.progress = 100;
        break;
      case JobStatus.FAILED:
        job.failedAt = now;
        if (error) {
          job.error = error;
        }
        break;
      case JobStatus.TIMEOUT:
        job.timeoutAt = now;
        if (error) {
          job.error = error;
        }
        break;
      case JobStatus.RETRYING:
        // Keep existing timestamps
        break;
    }

    // Clear error if transitioning to non-error state
    if (newStatus !== JobStatus.FAILED && newStatus !== JobStatus.TIMEOUT) {
      job.error = undefined;
    }
  }

  // Convenience methods for common transitions
  static markProcessing<T>(job: Job<T>): void {
    this.transition(job, JobStatus.PROCESSING);
    job.attempts += 1; // Increment attempt counter
  }

  static markCompleted<T>(job: Job<T>): void {
    this.transition(job, JobStatus.COMPLETED);
  }

  static markFailed<T>(job: Job<T>, error: string): void {
    this.transition(job, JobStatus.FAILED, error);
  }

  static markTimeout<T>(job: Job<T>, timeout: number): void {
    this.transition(job, JobStatus.TIMEOUT, ERROR_MESSAGES.JOB_TIMEOUT(timeout));
  }

  static markRetrying<T>(job: Job<T>): void {
    this.transition(job, JobStatus.RETRYING);
  }

  static markCancelled<T>(job: Job<T>): void {
    this.transition(job, JobStatus.CANCELLED);
  }

  // Reset job for replay from DLQ
  static resetForReplay<T>(job: Job<T>): void {
    if (job.status === JobStatus.FAILED || job.status === JobStatus.TIMEOUT) {
      job.status = JobStatus.PENDING;
      job.attempts = 0;
      job.error = undefined;
      job.failedAt = undefined;
      job.timeoutAt = undefined;
      job.startedAt = undefined;
      job.completedAt = undefined;
      job.progress = undefined;
    } else {
      throw new Error(`Cannot replay job ${job.id} from state ${job.status}`);
    }
  }

  // State query methods
  static isTerminal(status: JobStatus): boolean {
    return status === JobStatus.COMPLETED || status === JobStatus.CANCELLED;
  }

  static isErrorState(status: JobStatus): boolean {
    return status === JobStatus.FAILED || status === JobStatus.TIMEOUT;
  }

  static canProcess(status: JobStatus): boolean {
    return status === JobStatus.PENDING || status === JobStatus.RETRYING;
  }
}
```

**State Transition Side Effects:**
- **PROCESSING**: Sets `startedAt`, increments `attempts`
- **COMPLETED**: Sets `completedAt`, sets `progress = 100`, clears error
- **FAILED**: Sets `failedAt`, sets `error`, clears on retry
- **TIMEOUT**: Sets `timeoutAt`, sets `error`, clears on retry
- **RETRYING**: Keeps existing timestamps, preserves error
- **CANCELLED**: Terminal state, no side effects
- **PENDING**: (from retry/replay) Resets attempt counter and timestamps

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

## 🔗 Related Documentation

### Next Steps
- **Baseline Status:** [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current implementation
- **Limitations:** [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) - Architecture constraints

### Related Documents
- 📘 [README.md](./README.md) - Main entry point
- 📘 [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current status
- 📗 [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Production assessment
- 📙 [IMPROVEMENT_ROADMAP.md](./IMPROVEMENT_ROADMAP.md) - Future changes

### Navigation
- 📋 [INDEX.md](./INDEX.md) - Complete document index
- 🔝 [Back to Top](#queue-system---architecture-overview) - Top of document

---

**Document Version:** 2.0  
**Last Updated:** January 2025  
**Next Review:** Quarterly or on architectural changes

