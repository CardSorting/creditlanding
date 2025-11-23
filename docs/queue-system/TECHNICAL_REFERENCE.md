# Queue System - Technical Reference

> **Comprehensive technical reference for the queue system**  
> API details, configuration, algorithms, and implementation internals

**Last Updated:** January 2025 | **Version:** 2.0 | **Status:** ✅ Complete

---

## 🚀 Quick Navigation

**Related Documents:**
- 📘 [README.md](./README.md) - Main entry point
- 📘 [ARCHITECTURE_OVERVIEW.md](./ARCHITECTURE_OVERVIEW.md) - Architecture details
- 📘 [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current status
- 📗 [SINGLE_INSTANCE_GUIDE.md](./SINGLE_INSTANCE_GUIDE.md) - Deployment guide

**Quick Links:**
- [API Reference](#api-reference) - Complete API documentation
- [Configuration Reference](#configuration-reference) - All configuration options
- [Algorithms & Internals](#algorithms--internals) - Implementation details
- [Performance Characteristics](#performance-characteristics) - Performance specs
- [Error Handling](#error-handling) - Error handling patterns

---

## 📋 Table of Contents

1. [API Reference](#api-reference)
2. [Configuration Reference](#configuration-reference)
3. [Algorithms & Internals](#algorithms--internals)
4. [Performance Characteristics](#performance-characteristics)
5. [Error Handling](#error-handling)
6. [Constants & Defaults](#constants--defaults)
7. [Type Definitions](#type-definitions)
8. [Event Reference](#event-reference)

---

## API Reference

### QueueManager

**Singleton class for managing multiple queue instances**

#### Static Methods

##### `getQueue<T>(name: string, options?: QueueOptions): InMemoryQueue<T>`

Get or create a queue instance by name.

**Parameters:**
- `name: string` - Queue name (unique identifier)
- `options?: QueueOptions` - Optional queue configuration (merged with defaults)

**Returns:** `InMemoryQueue<T>` - Queue instance

**Example:**
```typescript
const queue = QueueManager.getQueue('my-queue', {
  concurrency: 5,
  maxAttempts: 3,
});
```

##### `initialize(): void`

Initialize the queue manager with periodic cleanup and metrics collection.

**Effects:**
- Sets up cleanup interval (default: 1 hour)
- Sets up metrics logging interval (default: 5 minutes)

##### `shutdown(): Promise<void>`

Gracefully shutdown all queues.

**Returns:** Promise that resolves when all queues are stopped

---

### InMemoryQueue<T>

**Main queue class implementing the public API**

#### Constructor

##### `constructor(options?: QueueOptions)`

Create a new queue instance.

**Parameters:**
- `options?: QueueOptions` - Queue configuration (merged with defaults)

**Initialization:**
1. Creates `QueueContext` with merged options
2. Sets up event forwarding from `EventManager` to `EventEmitter`
3. Initializes all services via `ServiceFactory`

#### Methods

##### `add(type: string, data: T, options?: JobAddOptions): Promise<string>`

Add a job to the queue.

**Parameters:**
- `type: string` - Job type identifier (must match registered processor)
- `data: T` - Job data (generic type)
- `options?: JobAddOptions` - Optional job-specific options

**Returns:** `Promise<string>` - Job ID

**Throws:**
- `Error` - If rate limit exceeded
- `Error` - If queue is full (backpressure)
- `Error` - If validation fails

**Rate Limiting:**
- Checked before job addition
- Uses token bucket algorithm
- Throws `RATE_LIMIT_EXCEEDED` if limit exceeded

**Example:**
```typescript
const jobId = await queue.add('trait-generation', {
  listingId: '123',
  config: { ... }
}, {
  priority: JobPriority.HIGH,
  maxAttempts: 5,
  timeout: 60000,
  scheduledAt: new Date(Date.now() + 5000), // Schedule 5s in future
});
```

##### `process(type: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void`

Register a processor for a job type.

**Parameters:**
- `type: string` - Job type identifier
- `processor: QueueProcessor<T>` - Processor implementation
- `middleware?: JobMiddleware<T>[]` - Optional middleware chain

**Effects:**
- Registers processor in `QueueState.processors`
- Initializes middleware chain if provided
- Creates circuit breaker if configured in options
- Triggers processing start

**Example:**
```typescript
queue.process('trait-generation', new TraitGenerationProcessor(), [
  loggingMiddleware,
  timingMiddleware,
]);
```

##### `pause(): void`

Pause queue processing.

**Effects:**
- Sets `QueueState.isPaused = true`
- Emits `queue:paused` event
- Stops processing new jobs (current jobs continue)

##### `resume(): void`

Resume queue processing.

**Effects:**
- Sets `QueueState.isPaused = false`
- Emits `queue:resumed` event
- Triggers processing start

##### `getJob(jobId: string): Job<T> | undefined`

Get job by ID.

**Parameters:**
- `jobId: string` - Job identifier

**Returns:** `Job<T> | undefined` - Job object or undefined if not found

##### `getJobStatus(jobId: string): string | null`

Get job status.

**Parameters:**
- `jobId: string` - Job identifier

**Returns:** `string | null` - Job status or null if not found

##### `updateProgress(jobId: string, progress: number): void`

Update job progress (0-100).

**Parameters:**
- `jobId: string` - Job identifier
- `progress: number` - Progress percentage (0-100)

**Effects:**
- Updates `job.progress`
- Emits `job:progress` event

**Note:** Only works for jobs in `PROCESSING` state

##### `cancel(jobId: string): Promise<boolean>`

Cancel a job.

**Parameters:**
- `jobId: string` - Job identifier

**Returns:** `Promise<boolean>` - `true` if cancelled, `false` if not found or cannot be cancelled

**Throws:**
- Cannot cancel jobs in terminal states (`COMPLETED`, `CANCELLED`)

##### `getStats(): QueueStats`

Get queue statistics.

**Returns:** `QueueStats` - Real-time statistics object

**Statistics Include:**
- Job counts by status (pending, processing, completed, failed, etc.)
- Average processing time
- Average wait time
- Throughput (jobs per minute)
- Error rate (percentage)

##### `getMetrics(): QueueMetrics`

Get detailed performance metrics.

**Returns:** `QueueMetrics` - Metrics object

**Metrics Include:**
- Total jobs processed/failed/completed
- Total processing/wait time
- Peak/current concurrency
- Deduplication count
- Batch count
- Circuit breaker trips

##### `getDeadLetterQueue(): Job<T>[]`

Get all jobs in the dead letter queue.

**Returns:** `Job<T>[]` - Array of failed jobs

##### `replayJob(jobId: string): Promise<string>`

Replay a job from the dead letter queue.

**Parameters:**
- `jobId: string` - Job identifier

**Returns:** `Promise<string>` - Job ID

**Throws:**
- `Error` - If job not found in DLQ

**Effects:**
- Resets job state (attempts, timestamps, errors)
- Removes from DLQ
- Re-inserts into pending queue
- Triggers processing

##### `cleanup(maxAge?: number): void`

Remove old completed/failed jobs.

**Parameters:**
- `maxAge?: number` - Maximum age in milliseconds (default: 1 hour)

**Effects:**
- Removes jobs older than `maxAge` from terminal/error states
- Clears associated timeouts
- Removes from state maps

##### `healthCheck(): { healthy: boolean; issues: string[] }`

Perform health check.

**Returns:** Health check result object

**Checks:**
- Queue is processing (if pending jobs exist)
- Error rate is not too high (< 50%)
- Processors are registered
- Job count is not too high (< 10,000)

##### `stop(): Promise<void>`

Gracefully stop queue processing.

**Effects:**
- Clears processing interval
- Cancels all job timeouts
- Waits for current jobs to complete (max 30 seconds)
- Cancels remaining processing jobs
- Sets `isProcessing = false`

**Returns:** Promise that resolves when stopped

---

### QueueProcessor<T>

**Interface for job processors**

#### Methods

##### `process(job: Job<T>): Promise<void>`

Process a job.

**Parameters:**
- `job: Job<T>` - Job object

**Returns:** `Promise<void>` - Resolves on success, rejects on failure

**Throws:**
- Any error will trigger retry logic (if attempts remaining)

##### `onProgress?(job: Job<T>, progress: number): void | Promise<void>`

Optional progress callback.

**Parameters:**
- `job: Job<T>` - Job object
- `progress: number` - Progress percentage (0-100)

##### `onTimeout?(job: Job<T>): void | Promise<void>`

Optional timeout callback.

**Parameters:**
- `job: Job<T>` - Job object

**Called When:**
- Job timeout expires
- Before job is moved to DLQ

---

## Configuration Reference

### QueueOptions

**Complete queue configuration interface**

```typescript
interface QueueOptions {
  // Concurrency Control
  concurrency?: number;                    // Default: 3
  maxQueueSize?: number;                   // Default: undefined (no limit)

  // Retry Configuration
  maxAttempts?: number;                    // Default: 3
  retryDelay?: number;                     // Default: 5000 (5 seconds)
  retryBackoff?: boolean;                  // Default: true

  // Timeout Configuration
  defaultTimeout?: number;                 // Default: 300000 (5 minutes)

  // Rate Limiting
  rateLimit?: {
    max: number;                           // Max jobs per window
    window: number;                        // Time window in milliseconds
  };

  // Dead Letter Queue
  enableDeadLetterQueue?: boolean;         // Default: true

  // Metrics
  enableMetrics?: boolean;                 // Default: true

  // Batch Processing
  batchOptions?: {
    size: number;                          // Default: 10
    timeout: number;                       // Default: 5000 (5 seconds)
  };

  // Deduplication
  deduplication?: {
    enabled: boolean;                     // Default: false
    ttl: number;                          // Default: 3600000 (1 hour)
    keyGenerator?: (job: Job<any>) => string;
  };

  // Circuit Breaker
  circuitBreaker?: {
    failureThreshold: number;              // Default: 5
    resetTimeout: number;                  // Default: 60000 (1 minute)
  };

  // Debug
  enableDebug?: boolean;                   // Default: false
}
```

### Default Configuration Values

| Option | Default | Description |
|--------|---------|-------------|
| `concurrency` | `3` | Number of concurrent jobs |
| `maxAttempts` | `3` | Maximum retry attempts |
| `retryDelay` | `5000` | Base retry delay (5 seconds) |
| `retryBackoff` | `true` | Enable exponential backoff |
| `defaultTimeout` | `300000` | Default job timeout (5 minutes) |
| `enableDeadLetterQueue` | `true` | Enable DLQ |
| `enableMetrics` | `true` | Enable metrics collection |
| `batchOptions.size` | `10` | Batch size |
| `batchOptions.timeout` | `5000` | Batch timeout (5 seconds) |
| `deduplication.enabled` | `false` | Enable deduplication |
| `deduplication.ttl` | `3600000` | Deduplication TTL (1 hour) |
| `circuitBreaker.failureThreshold` | `5` | Failures before opening circuit |
| `circuitBreaker.resetTimeout` | `60000` | Reset timeout (1 minute) |

### JobAddOptions

**Options for adding a job**

```typescript
interface JobAddOptions {
  maxAttempts?: number;                    // Override queue default
  retryDelay?: number;                     // Override queue default
  priority?: JobPriority;                  // Default: NORMAL
  timeout?: number;                        // Override queue default
  scheduledAt?: Date;                      // Schedule for future
  tags?: string[];                         // Job tags for categorization
  metadata?: Record<string, any>;          // Additional metadata
  deduplicationKey?: string;               // Custom deduplication key
}
```

### JobPriority

**Priority levels (higher number = higher priority)**

```typescript
enum JobPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
}
```

**Priority Queue Ordering:**
1. Priority (descending: CRITICAL > HIGH > NORMAL > LOW)
2. Creation time (ascending: FIFO within same priority)

---

## Algorithms & Internals

### Retry Algorithm (Exponential Backoff)

**Formula:**
```
delay = baseDelay * 2^(attempts - 1)
```

**Where:**
- `baseDelay` = `job.retryDelay` or `config.retryDelay` (default: 5000ms)
- `attempts` = current attempt number (starts at 1)

**Example Retry Delays:**
- Attempt 1: 5000ms (5 seconds)
- Attempt 2: 10000ms (10 seconds)
- Attempt 3: 20000ms (20 seconds)
- Attempt 4: 40000ms (40 seconds)

**If `retryBackoff: false`:**
- All retries use constant delay: `baseDelay`

**Implementation:**
```typescript
static calculateRetryDelay(job: Job, config: RetryConfig): number {
  if (!config.retryBackoff) {
    return job.retryDelay || config.retryDelay;
  }
  
  const baseDelay = job.retryDelay || config.retryDelay;
  return baseDelay * Math.pow(2, job.attempts - 1);
}
```

### Rate Limiting Algorithm (Token Bucket)

**Algorithm:** Token bucket with sliding window

**Behavior:**
1. Initialize bucket with `max` tokens
2. Each job consumes one token
3. When bucket is empty, reject requests
4. Reset bucket after `window` milliseconds

**State:**
```typescript
interface RateLimitState {
  count: number;        // Current token count
  resetAt: Date;        // Window reset time
}
```

**Implementation:**
```typescript
checkRateLimit(config: RateLimitConfig): boolean {
  const now = new Date();
  
  // Reset if window expired
  if (!this.state || now > this.state.resetAt) {
    this.state = {
      count: 0,
      resetAt: new Date(now.getTime() + config.window),
    };
  }
  
  // Check limit
  if (this.state.count >= config.max) {
    return false; // Rate limit exceeded
  }
  
  // Increment and allow
  this.state.count++;
  return true;
}
```

**Example:**
- `rateLimit: { max: 100, window: 60000 }` = 100 jobs per minute

### Priority Queue Algorithm

**Data Structure:** Sorted array (`pendingJobs: Job[]`)

**Sorting:**
1. Primary: Priority (descending)
2. Secondary: Creation time (ascending - FIFO)

**Implementation:**
```typescript
pendingJobs.sort((a, b) => {
  // First by priority (higher first)
  if (b.priority !== a.priority) {
    return b.priority - a.priority;
  }
  // Then by creation time (older first)
  return a.createdAt.getTime() - b.createdAt.getTime();
});
```

**Time Complexity:**
- Insertion: O(n) - Array insertion + sort
- Retrieval: O(1) - Array shift (removes first element)

**Note:** For high-volume queues, consider binary heap for O(log n) insertion

### Circuit Breaker Algorithm

**States:**
- `CLOSED` - Normal operation
- `OPEN` - Circuit open, reject all requests
- `HALF_OPEN` - Testing if service recovered

**State Transitions:**
1. `CLOSED` → `OPEN`: After `failureThreshold` consecutive failures
2. `OPEN` → `HALF_OPEN`: After `resetTimeout` milliseconds
3. `HALF_OPEN` → `CLOSED`: On successful request
4. `HALF_OPEN` → `OPEN`: On failure

**Implementation:**
```typescript
async execute<T>(fn: () => Promise<T>, onOpen: () => void): Promise<T> {
  if (this.state.state === 'open') {
    onOpen();
    throw new Error(ERROR_MESSAGES.CIRCUIT_BREAKER_OPEN);
  }
  
  try {
    const result = await fn();
    if (this.state.state === 'half-open') {
      this.state.state = 'closed';
      this.state.failures = 0;
    }
    return result;
  } catch (error) {
    this.recordFailure();
    throw error;
  }
}
```

### Job Deduplication Algorithm

**Key Generation:**
1. Use custom `keyGenerator` if provided
2. Default: `${job.type}:${JSON.stringify(job.data)}`

**Storage:**
- Map with TTL: `deduplicationCache: Map<string, DeduplicationEntry>`
- Entry expires after `ttl` milliseconds

**Check:**
```typescript
const existing = deduplicationCache.get(dedupKey);
if (existing && existing.expiresAt > new Date()) {
  return existing.jobId; // Duplicate found
}
```

**Cleanup:**
- Expired entries removed on check
- Can grow indefinitely if jobs never complete (memory leak risk)

### Batch Processing Algorithm

**Behavior:**
1. Collect jobs in batch queue
2. Process batch when:
   - Batch size reached (`batchOptions.size`)
   - Batch timeout expires (`batchOptions.timeout`)

**State:**
```typescript
interface BatchQueueState {
  jobs: Job<any>[];
  timeoutId?: NodeJS.Timeout;
}
```

**Implementation:**
```typescript
// Add to batch
batchQueue.jobs.push(job);

// Check if full
if (batchQueue.jobs.length >= config.size) {
  processBatch();
} else {
  // Set timeout if first job
  if (!batchQueue.timeoutId) {
    batchQueue.timeoutId = setTimeout(() => {
      processBatch();
    }, config.timeout);
  }
}
```

---

## Performance Characteristics

### Time Complexity

| Operation | Complexity | Notes |
|-----------|------------|-------|
| `add()` | O(1) | Rate limit check O(1), job creation O(1), priority insert O(n) |
| `process()` | O(1) | Register processor O(1) |
| `getJob()` | O(1) | Map lookup |
| `getStats()` | O(n) | Iterates all jobs |
| `priorityQueue.insert()` | O(n) | Array insertion + sort |
| `priorityQueue.remove()` | O(1) | Array shift |
| `deduplication.check()` | O(1) | Map lookup |
| `rateLimit.check()` | O(1) | Simple comparison |

### Space Complexity

| Component | Space | Notes |
|-----------|-------|-------|
| Job storage | O(n) | One entry per job |
| Pending queue | O(n) | Array of jobs |
| Processing map | O(c) | c = concurrency limit |
| Dead letter queue | O(f) | f = failed jobs |
| Deduplication cache | O(d) | d = unique dedup keys |
| Batch queues | O(b) | b = batches in progress |

**Memory Growth:**
- Jobs accumulate until `cleanup()` called
- Deduplication cache grows with unique job keys
- Dead letter queue grows with failures
- No automatic memory limits (manual cleanup required)

### Concurrency Model

**Processing Model:**
- Asynchronous, non-blocking
- Concurrency controlled by `concurrency` option
- Each job processed in separate async context
- No thread pool (single-threaded Node.js event loop)

**Processing Loop:**
```typescript
while (
  pendingJobs.length > 0 &&
  processingJobs.size < concurrency
) {
  const job = shiftNextPendingJob();
  executeJob(job, processor).catch(handleError); // Don't await - concurrent
}
```

**Characteristics:**
- ✅ Non-blocking (doesn't block event loop)
- ✅ Concurrent (multiple jobs processed simultaneously)
- ⚠️ Limited by concurrency setting
- ⚠️ CPU-bound jobs can starve event loop

### Scalability Limits

**Recommended Limits:**
- **Concurrent Jobs:** 1-10 per queue instance
- **Pending Jobs:** < 10,000 (memory concern)
- **Total Jobs in Memory:** < 50,000 (cleanup required)
- **Job Processing Time:** < 5 minutes (timeout risk)

**Bottlenecks:**
1. **Priority Queue Sorting:** O(n) insertion at scale
2. **Memory:** All state in memory
3. **Event Loop:** CPU-bound jobs block processing
4. **Single Instance:** Cannot scale horizontally

---

## Error Handling

### Error Types

**Rate Limit Exceeded:**
```typescript
throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
// "Rate limit exceeded. Please try again later."
```

**Queue Full (Backpressure):**
```typescript
throw new Error(ERROR_MESSAGES.QUEUE_FULL(maxSize, current));
// "Queue is full. Max size: 1000. Current: 1000"
```

**Circuit Breaker Open:**
```typescript
throw new Error(ERROR_MESSAGES.CIRCUIT_BREAKER_OPEN);
// "Circuit breaker is OPEN - service unavailable"
```

**No Processor:**
```typescript
throw new Error(ERROR_MESSAGES.NO_PROCESSOR(type));
// "No processor registered for job type: trait-generation"
```

**Job Not Found:**
```typescript
throw new Error(ERROR_MESSAGES.JOB_NOT_FOUND(jobId));
// "Job abc123 not found in dead letter queue"
```

**Job Timeout:**
```typescript
throw new Error(ERROR_MESSAGES.JOB_TIMEOUT(timeout));
// "Job timed out after 300000ms"
```

**Invalid State Transition:**
```typescript
throw new Error(`Invalid state transition from ${from} to ${to} for job ${jobId}`);
```

### Error Handling Flow

**Job Processing Error:**
```
1. Job fails (processor throws error)
2. Clear timeout
3. Execute error middleware
4. Check retry: job.attempts < job.maxAttempts
   ├─ Yes: Schedule retry with exponential backoff
   └─ No: Move to dead letter queue
5. Emit 'job:failed' event
6. Continue processing next job
```

**Timeout Error:**
```
1. Timeout expires
2. Call processor.onTimeout() if exists
3. Clear timeout
4. Transition to TIMEOUT state
5. Move to dead letter queue (if enabled)
6. Emit 'job:timeout' event
```

**Middleware Error:**
```
1. Middleware throws error
2. Fail job immediately (no retry)
3. Emit 'job:failed' event
```

---

## Constants & Defaults

### Timing Constants

```typescript
const TIMING = {
  CLEANUP_INTERVAL: 3600000,           // 1 hour
  METRICS_INTERVAL: 300000,            // 5 minutes
  PROCESSING_CHECK_INTERVAL: 100,      // 100ms
  SHUTDOWN_MAX_WAIT: 30000,            // 30 seconds
  DEDUPLICATION_TTL: 3600000,          // 1 hour
  JOB_CLEANUP_MAX_AGE: 3600000,        // 1 hour
} as const;
```

### Health Thresholds

```typescript
const HEALTH_THRESHOLDS = {
  HIGH_ERROR_RATE: 50,                 // 50%
  HIGH_JOB_COUNT: 10000,               // 10,000 jobs
} as const;
```

### Circuit Breaker Defaults

```typescript
const CIRCUIT_BREAKER_DEFAULTS = {
  failureThreshold: 5,
  resetTimeout: 60000,                 // 1 minute
  halfOpenMaxAttempts: 3,
} as const;
```

---

## Type Definitions

### Job<T>

```typescript
interface Job<T = any> {
  id: string;
  type: string;
  data: T;
  status: JobStatus;
  priority: JobPriority;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  timeoutAt?: Date;
  error?: string;
  retryDelay?: number;
  timeout?: number;
  progress?: number;                   // 0-100
  metadata?: Record<string, any>;
  parentJobId?: string;
  tags?: string[];
}
```

### JobStatus

```typescript
enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying',
  TIMEOUT = 'timeout',
  CANCELLED = 'cancelled',
}
```

### QueueStats

```typescript
interface QueueStats {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  timeout: number;
  cancelled: number;
  total: number;
  averageProcessingTime: number;       // milliseconds
  averageWaitTime: number;             // milliseconds
  throughput: number;                  // jobs per minute
  errorRate: number;                   // percentage
}
```

### QueueMetrics

```typescript
interface QueueMetrics {
  jobsProcessed: number;
  jobsFailed: number;
  jobsCompleted: number;
  totalProcessingTime: number;         // milliseconds
  totalWaitTime: number;               // milliseconds
  lastProcessedAt?: Date;
  peakConcurrency: number;
  currentConcurrency: number;
  jobsDeduplicated: number;
  jobsBatched: number;
  circuitBreakerTrips: number;
}
```

---

## Event Reference

### Event Names

```typescript
const QUEUE_EVENTS = {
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
} as const;
```

### Event Payloads

**job:added**
```typescript
event: 'job:added'
payload: Job<T>
```

**job:processing**
```typescript
event: 'job:processing'
payload: Job<T>
```

**job:progress**
```typescript
event: 'job:progress'
payload: Job<T>
```

**job:completed**
```typescript
event: 'job:completed'
payload: Job<T>
```

**job:failed**
```typescript
event: 'job:failed'
payload: Job<T>
```

**job:timeout**
```typescript
event: 'job:timeout'
payload: Job<T>
```

**job:retrying**
```typescript
event: 'job:retrying'
payload: Job<T>
```

**job:cancelled**
```typescript
event: 'job:cancelled'
payload: Job<T>
```

**job:deadletter**
```typescript
event: 'job:deadletter'
payload: Job<T>
```

**queue:paused**
```typescript
event: 'queue:paused'
payload: void
```

**queue:resumed**
```typescript
event: 'queue:resumed'
payload: void
```

### Event Listener Example

```typescript
queue.on('job:completed', (job) => {
  console.log(`Job ${job.id} completed in ${job.duration}ms`);
});

queue.on('job:failed', (job) => {
  console.error(`Job ${job.id} failed: ${job.error}`);
});

queue.on('queue:paused', () => {
  console.log('Queue processing paused');
});
```

---

## 🔗 Related Documentation

### Next Steps
- **Architecture:** [ARCHITECTURE_OVERVIEW.md](./ARCHITECTURE_OVERVIEW.md) - System design
- **Deployment:** [SINGLE_INSTANCE_GUIDE.md](./SINGLE_INSTANCE_GUIDE.md) - Deployment guide
- **Limitations:** [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) - Constraints

### Related Documents
- 📘 [README.md](./README.md) - Main entry point
- 📘 [ARCHITECTURE_OVERVIEW.md](./ARCHITECTURE_OVERVIEW.md) - Architecture details
- 📘 [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current status
- 📗 [SINGLE_INSTANCE_GUIDE.md](./SINGLE_INSTANCE_GUIDE.md) - Deployment guide

### Navigation
- 📋 [INDEX.md](./INDEX.md) - Complete document index
- 🔝 [Back to Top](#queue-system---technical-reference) - Top of document

---

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Next Review:** Quarterly or on API changes

