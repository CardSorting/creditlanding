# Configuration System

## Overview

The configuration system provides type-safe, composable queue configurations using a fluent builder pattern. It eliminates configuration errors and provides reusable presets for common use cases.

## QueueConfigurationBuilder

### Location
`jobs/registry/QueueConfigurationBuilder.ts`

### Purpose
- Type-safe configuration
- Fluent builder API
- Preset configurations
- Composable configs
- Validation support

## Basic Usage

### Using Presets

```typescript
import { QueueConfigurationBuilder } from '../registry/QueueConfigurationBuilder';

// Use preset configuration
const config = QueueConfigurationBuilder.compute();
const config = QueueConfigurationBuilder.notification();
const config = QueueConfigurationBuilder.batch();
```

### Custom Configuration

```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(5)
  .maxAttempts(3)
  .timeout(60000)
  .rateLimit(100, 60000)
  .deadLetterQueue(true)
  .metrics(true)
  .circuitBreaker(5, 30000)
  .deduplication(true, 3600000)
  .maxQueueSize(1000)
  .build();
```

## Preset Configurations

### Compute
For compute-intensive jobs (image generation, AI processing).

```typescript
QueueConfigurationBuilder.compute()
```

**Settings**:
- Concurrency: 3
- Max Attempts: 3
- Retry Delay: 10s
- Timeout: 10 minutes
- Rate Limit: 10/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 5 failures, 60s reset
- Deduplication: Enabled (1 hour TTL)
- Max Queue Size: 1000

### Notification
For high-throughput, low-latency jobs (notifications, webhooks).

```typescript
QueueConfigurationBuilder.notification()
```

**Settings**:
- Concurrency: 20
- Max Attempts: 5
- Retry Delay: 2s
- Timeout: 30 seconds
- Rate Limit: 200/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 10 failures, 30s reset
- Deduplication: Enabled (30 min TTL)
- Max Queue Size: 5000

### Batch
For batch processing jobs (credit operations, analytics).

```typescript
QueueConfigurationBuilder.batch()
```

**Settings**:
- Concurrency: 5
- Max Attempts: 2
- Retry Delay: 5s
- Timeout: 5 minutes
- Rate Limit: 50/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 3 failures, 60s reset
- Deduplication: Disabled
- Max Queue Size: 500

### Event
For event-driven jobs (event handlers).

```typescript
QueueConfigurationBuilder.event()
```

**Settings**:
- Concurrency: 10
- Max Attempts: 3
- Retry Delay: 1s
- Timeout: 30 seconds
- Rate Limit: 500/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 20 failures, 60s reset
- Deduplication: Enabled (30 min TTL)
- Max Queue Size: 5000

### Maintenance
For maintenance and cleanup jobs.

```typescript
QueueConfigurationBuilder.maintenance()
```

**Settings**:
- Concurrency: 2
- Max Attempts: 1
- Retry Delay: 0
- Timeout: 10 minutes
- Rate Limit: 10/min
- Dead Letter Queue: Disabled
- Circuit Breaker: 5 failures, 5 min reset
- Deduplication: Disabled
- Max Queue Size: 100

### File
For file operations (uploads, downloads).

```typescript
QueueConfigurationBuilder.file()
```

**Settings**:
- Concurrency: 10
- Max Attempts: 3
- Retry Delay: 5s
- Timeout: 2 minutes
- Rate Limit: 100/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 10 failures, 60s reset
- Deduplication: Enabled (1 hour TTL)
- Max Queue Size: 2000

### Document
For document generation jobs.

```typescript
QueueConfigurationBuilder.document()
```

**Settings**:
- Concurrency: 5
- Max Attempts: 2
- Retry Delay: 3s
- Timeout: 1 minute
- Rate Limit: 50/min
- Dead Letter Queue: Enabled
- Circuit Breaker: 5 failures, 30s reset
- Deduplication: Enabled (30 min TTL)
- Max Queue Size: 1000

### Cache
For cache operations.

```typescript
QueueConfigurationBuilder.cache()
```

**Settings**:
- Concurrency: 15
- Max Attempts: 2
- Retry Delay: 1s
- Timeout: 30 seconds
- Rate Limit: 300/min
- Dead Letter Queue: Disabled
- Circuit Breaker: 10 failures, 30s reset
- Deduplication: Enabled (10 min TTL)
- Max Queue Size: 3000

## Builder Methods

### Concurrency
```typescript
.concurrency(5) // Process 5 jobs concurrently
```

### Max Attempts
```typescript
.maxAttempts(3) // Retry up to 3 times
```

### Retry Delay
```typescript
.retryDelay(5000) // Wait 5 seconds between retries
```

### Retry Backoff
```typescript
.retryBackoff(true) // Enable exponential backoff
```

### Timeout
```typescript
.timeout(60000) // 1 minute timeout
```

### Rate Limit
```typescript
.rateLimit(100, 60000) // 100 jobs per 60 seconds
```

### Dead Letter Queue
```typescript
.deadLetterQueue(true) // Enable dead letter queue
```

### Metrics
```typescript
.metrics(true) // Enable metrics collection
```

### Circuit Breaker
```typescript
.circuitBreaker(5, 60000) // 5 failures, 60s reset
```

### Deduplication
```typescript
.deduplication(true, 3600000) // Enable, 1 hour TTL
.deduplication(false) // Disable
```

### Max Queue Size
```typescript
.maxQueueSize(1000) // Maximum 1000 jobs in queue
```

## Composing Configurations

### Start with Preset, Customize

```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(QueueConfigurationBuilder.compute().concurrency || 3)
  .maxAttempts(5) // Override preset
  .timeout(120000) // Override preset
  .build();
```

### Better: Extend Preset

```typescript
// Create custom preset
const customCompute = () => {
  return new QueueConfigurationBuilder()
    .concurrency(5) // Higher concurrency
    .maxAttempts(QueueConfigurationBuilder.compute().maxAttempts || 3)
    .timeout(QueueConfigurationBuilder.compute().defaultTimeout || 600000)
    .build();
};
```

## Configuration Validation

### Automatic Validation

Configurations are validated at startup:

```typescript
// In initializeJobProcessors.ts
const validation = ConfigurationValidator.validateAll(configs);

if (!validation.valid) {
  throw new Error(`Configuration validation failed: ${errors}`);
}
```

### Validation Rules

- **Concurrency**: Must be positive number, warns if > 100
- **Max Attempts**: Must be positive number
- **Timeout**: Must be non-negative, warns if > 1 hour
- **Rate Limit**: Must have valid max and window
- **Circuit Breaker**: Valid thresholds and timeouts
- **Queue Size**: Must be positive, warns if > 100k

## Best Practices

### 1. Use Presets When Possible
✅ **Good**: Use preset
```typescript
config: 'compute' // In JobProcessorRegistrations
```

❌ **Bad**: Custom config for standard use case
```typescript
config: {
  concurrency: 3,
  maxAttempts: 3,
  // ... many more properties
}
```

### 2. Customize Only What's Needed
✅ **Good**: Minimal customization
```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(5) // Only override what's different
  .build();
```

❌ **Bad**: Recreate entire config
```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(5)
  .maxAttempts(3)
  .retryDelay(10000)
  // ... all properties
  .build();
```

### 3. Match Configuration to Job Type
✅ **Good**: Appropriate preset
```typescript
// For notifications
config: 'notification'

// For compute-intensive
config: 'compute'
```

❌ **Bad**: Wrong preset
```typescript
// Using compute config for notifications
config: 'compute' // Too low concurrency
```

### 4. Validate Configurations
✅ **Good**: Let system validate
```typescript
// Automatic validation at startup
```

❌ **Bad**: Skip validation
```typescript
// No validation - errors at runtime
```

## Configuration Examples

### High-Throughput Queue
```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(50)
  .maxAttempts(3)
  .timeout(10000)
  .rateLimit(1000, 60000)
  .deduplication(true, 600000)
  .maxQueueSize(10000)
  .build();
```

### Low-Latency Queue
```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(1)
  .maxAttempts(1)
  .timeout(5000)
  .rateLimit(100, 60000)
  .deduplication(false)
  .maxQueueSize(100)
  .build();
```

### Resilient Queue
```typescript
const config = new QueueConfigurationBuilder()
  .concurrency(5)
  .maxAttempts(10)
  .retryDelay(1000)
  .retryBackoff(true)
  .timeout(300000)
  .circuitBreaker(3, 60000)
  .deadLetterQueue(true)
  .build();
```

## Troubleshooting

### Configuration Validation Failed
**Error**: `Configuration validation failed`

**Solution**:
1. Check validation errors in logs
2. Fix invalid values
3. Ensure all required fields present

### Queue Performance Issues
**Problem**: Queue too slow or too fast

**Solution**:
1. Adjust concurrency
2. Review rate limits
3. Check timeout values
4. Monitor metrics

### Too Many Retries
**Problem**: Jobs retrying too many times

**Solution**:
1. Reduce maxAttempts
2. Check retryDelay
3. Review error handling

## Performance Impact

### Configuration Choices

- **High Concurrency**: More CPU/memory usage
- **Low Timeout**: Faster failure detection
- **Rate Limiting**: Prevents overload
- **Deduplication**: Memory overhead
- **Circuit Breaker**: Prevents cascading failures

### Recommendations

- Start with presets
- Monitor metrics
- Adjust based on performance
- Test configuration changes

