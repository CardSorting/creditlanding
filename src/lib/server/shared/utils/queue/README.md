# In-Memory Queue System

> **Temporary replacement for Redis-based queue system**  
> Processes jobs asynchronously with retry logic and exponential backoff

## Overview

The in-memory queue system provides asynchronous job processing capabilities without requiring Redis. It's designed as a temporary solution that can be easily replaced with a Redis-based queue (like BullMQ) in the future.

## Features

- ✅ **Asynchronous Processing**: Jobs are processed in the background
- ✅ **Retry Logic**: Automatic retries with configurable attempts
- ✅ **Exponential Backoff**: Configurable retry delays with exponential backoff
- ✅ **Concurrency Control**: Limit concurrent job processing
- ✅ **Job Status Tracking**: Monitor job status (pending, processing, completed, failed)
- ✅ **Event Emitter**: Listen to job events
- ✅ **Graceful Shutdown**: Properly stops processing on shutdown
- ✅ **Auto Cleanup**: Removes old completed/failed jobs

## Architecture

```
QueueManager (Singleton)
    ↓
InMemoryQueue (Per Queue Name)
    ↓
Job Processors (Per Job Type)
    ↓
Job Execution
```

## Usage

### Basic Setup

The queue is automatically initialized in `server/src/index.ts`:

```typescript
import { QueueManager } from './shared/utils/queue';
import { TraitGenerationJobProcessor } from './shared/utils/queue';

// Initialize queue manager
QueueManager.initialize();

// Register job processor
const queue = QueueManager.getQueue('trait-generation');
queue.process('trait-generation', new TraitGenerationJobProcessor());
```

### Adding Jobs

```typescript
import { QueueManager } from './shared/utils/queue';

const queue = QueueManager.getQueue('trait-generation');

await queue.add('trait-generation', {
  listingId: '...',
  config: { ... },
}, {
  maxAttempts: 3,
  retryDelay: 10000, // 10 seconds
});
```

### Creating Job Processors

```typescript
import { Job, QueueProcessor } from '../types';

export interface MyJobData {
  // Your job data structure
}

export class MyJobProcessor implements QueueProcessor<MyJobData> {
  async process(job: Job<MyJobData>): Promise<void> {
    const { /* destructure data */ } = job.data;
    
    // Process the job
    // Throw error to trigger retry
  }
}
```

### Listening to Events

```typescript
const queue = QueueManager.getQueue('trait-generation');

queue.on('job:added', (job) => {
  console.log('Job added:', job.id);
});

queue.on('job:processing', (job) => {
  console.log('Job processing:', job.id);
});

queue.on('job:completed', (job) => {
  console.log('Job completed:', job.id);
});

queue.on('job:failed', (job) => {
  console.log('Job failed:', job.id, job.error);
});

queue.on('job:retrying', (job) => {
  console.log('Job retrying:', job.id);
});
```

### Getting Job Status

```typescript
const queue = QueueManager.getQueue('trait-generation');

// Get job by ID
const job = queue.getJob(jobId);

// Get job status
const status = queue.getJobStatus(jobId);

// Get queue statistics
const stats = queue.getStats();
// Returns: { pending, processing, completed, failed, total }
```

## Configuration

### Queue Options

```typescript
const queue = new InMemoryQueue({
  concurrency: 3,        // Number of concurrent jobs (default: 3)
  maxAttempts: 3,         // Maximum retry attempts (default: 3)
  retryDelay: 5000,       // Default retry delay in ms (default: 5000)
  retryBackoff: true,     // Exponential backoff (default: true)
});
```

### Job Options

```typescript
await queue.add('job-type', data, {
  maxAttempts: 5,         // Override default max attempts
  retryDelay: 10000,     // Override default retry delay
});
```

## Job Status

Jobs progress through the following states:

1. **PENDING**: Job is queued, waiting to be processed
2. **PROCESSING**: Job is currently being processed
3. **COMPLETED**: Job completed successfully
4. **FAILED**: Job failed after all retry attempts
5. **RETRYING**: Job failed but will be retried

## Retry Logic

### Exponential Backoff

When `retryBackoff` is enabled, retry delays increase exponentially:

- Attempt 1: `retryDelay * 2^0 = retryDelay`
- Attempt 2: `retryDelay * 2^1 = retryDelay * 2`
- Attempt 3: `retryDelay * 2^2 = retryDelay * 4`
- etc.

### Example

```typescript
// With retryDelay: 5000ms
// Attempt 1 fails → wait 5 seconds → retry
// Attempt 2 fails → wait 10 seconds → retry
// Attempt 3 fails → wait 20 seconds → retry
// Attempt 4 fails → job marked as FAILED
```

## Cleanup

Old completed/failed jobs are automatically cleaned up:

```typescript
// Cleanup jobs older than 1 hour (default)
queue.cleanup(3600000);

// Cleanup jobs older than 30 minutes
queue.cleanup(1800000);
```

The QueueManager automatically runs cleanup every hour for all queues.

## Graceful Shutdown

The queue system is integrated into the server's graceful shutdown:

```typescript
// In server/src/index.ts
await QueueManager.stopAll();
```

This ensures:
- No new jobs are accepted
- Current jobs complete processing
- All queues are properly stopped

## Current Implementation

### Trait Generation Queue

The trait generation queue processes drop trait generation jobs:

**Job Type:** `trait-generation`

**Job Data:**
```typescript
{
  listingId: string;
  config: TraitGenerationConfig;
}
```

**Processor:** `TraitGenerationJobProcessor`

**Configuration:**
- Concurrency: 3
- Max Attempts: 3
- Retry Delay: 10 seconds
- Retry Backoff: Enabled

## Limitations

⚠️ **This is a temporary in-memory solution with the following limitations:**

1. **No Persistence**: Jobs are lost on server restart
2. **Single Instance**: Cannot be used in a multi-instance deployment
3. **Memory Usage**: All jobs are stored in memory
4. **No Priority**: Jobs are processed in FIFO order
5. **No Delayed Jobs**: All jobs are processed immediately

## Migration to Redis

When ready to migrate to Redis (e.g., BullMQ), the interface is designed to be easily replaceable:

```typescript
// Current (In-Memory)
const queue = QueueManager.getQueue('trait-generation');

// Future (Redis/BullMQ)
const queue = new BullMQ('trait-generation', {
  connection: redisConnection,
});
```

The job processor interface remains the same, making migration straightforward.

## Monitoring

### Queue Statistics

```typescript
const stats = QueueManager.getAllStats();
// Returns:
// {
//   'trait-generation': {
//     pending: 5,
//     processing: 2,
//     completed: 100,
//     failed: 3,
//     total: 110
//   }
// }
```

### Job Tracking

```typescript
// Get specific job
const job = queue.getJob(jobId);
if (job) {
  console.log('Status:', job.status);
  console.log('Attempts:', job.attempts);
  console.log('Error:', job.error);
}
```

## Best Practices

1. **Handle Errors**: Always handle errors in job processors
2. **Idempotency**: Make jobs idempotent (safe to retry)
3. **Logging**: Log important job events
4. **Timeouts**: Consider adding timeouts for long-running jobs
5. **Resource Limits**: Monitor memory usage for large queues

## Troubleshooting

### Jobs Not Processing

- Check if processor is registered: `queue.getStats()`
- Verify job type matches processor type
- Check for errors in job processor

### Jobs Failing Immediately

- Check job processor implementation
- Verify job data structure
- Check error logs

### Memory Issues

- Reduce `maxAge` in cleanup
- Reduce queue size
- Consider migrating to Redis

## Related Documentation

- [Drop Trait Generation Service](../../../../domains/drops/services/dropTraitGenerationService.ts)
- [Trait Generation Job Processor](./jobs/TraitGenerationJob.ts)

---

**Last Updated:** January 2025  
**Status:** ✅ Implemented (Temporary Solution)

