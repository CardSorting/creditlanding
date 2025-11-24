# Performance Guide

## Overview

This guide covers performance optimization strategies for the queue system.

## Configuration Optimization

### Concurrency Tuning

**Rule of Thumb**:
- **CPU-intensive**: Concurrency = CPU cores
- **I/O-intensive**: Concurrency = 2-4x CPU cores
- **Mixed**: Start with CPU cores, adjust based on metrics

**Example**:
```typescript
// CPU-intensive (image processing)
const config = QueueConfigurationBuilder.compute()
  .concurrency(4) // Match CPU cores
  .build();

// I/O-intensive (API calls)
const config = QueueConfigurationBuilder.notification()
  .concurrency(20) // Higher for I/O
  .build();
```

### Rate Limiting

**Purpose**: Prevent overload

**Guidelines**:
- Set based on external service limits
- Consider downstream capacity
- Monitor and adjust

**Example**:
```typescript
// API with 100 req/min limit
const config = QueueConfigurationBuilder.notification()
  .rateLimit(100, 60000) // 100 per minute
  .build();
```

### Timeout Configuration

**Guidelines**:
- Set based on expected processing time
- Add buffer for variability
- Don't set too high (slow failure detection)

**Example**:
```typescript
// Quick operations
const config = QueueConfigurationBuilder.notification()
  .timeout(30000) // 30 seconds
  .build();

// Long-running operations
const config = QueueConfigurationBuilder.compute()
  .timeout(600000) // 10 minutes
  .build();
```

## Service Optimization

### Lazy Loading

Load services on demand:

```typescript
// In ServiceModuleRegistry
[ServiceNames.HEAVY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'HeavyService',
  category: 'category',
  description: 'Description',
  lazy: true, // Load only when needed
}
```

### Connection Pooling

Reuse connections:

```typescript
// Service maintains pool
// Jobs use existing connections
// No connection overhead per job
```

### Caching

Cache expensive operations:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const cache = this.getService<any>(ServiceNames.ADVANCED_CACHE);
  const cacheKey = `result-${context.job.data.id}`;
  
  // Check cache
  const cached = await cache.get(cacheKey);
  if (cached) {
    context.result = cached;
    return;
  }
  
  // Compute and cache
  const result = await this.computeExpensive(context.job.data);
  await cache.set(cacheKey, result, 3600000);
  context.result = result;
}
```

## Processing Optimization

### Parallel Processing

Process independent operations in parallel:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const [result1, result2, result3] = await Promise.all([
    this.process1(context.job.data),
    this.process2(context.job.data),
    this.process3(context.job.data),
  ]);
  
  context.result = { result1, result2, result3 };
}
```

### Batch Processing

Process items in batches:

```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  const batchSize = 100;
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    await this.processBatch(batch);
  }
}
```

### Streaming

Use streaming for large data:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const stream = this.createStream(context.job.data);
  
  for await (const chunk of stream) {
    await this.processChunk(chunk);
  }
}
```

## Memory Management

### Queue Size Limits

Limit queue size to prevent memory issues:

```typescript
const config = QueueConfigurationBuilder.batch()
  .maxQueueSize(1000) // Limit queue size
  .build();
```

### Clear References

Clear references after processing:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  try {
    await this.process(context.job.data);
  } finally {
    // Clear large references
    context.result = undefined;
    (context as any).largeData = undefined;
  }
}
```

### Garbage Collection

Allow GC between batches:

```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  const batchSize = 100;
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    await this.processBatch(batch);
    
    // Allow GC
    if (i % (batchSize * 10) === 0) {
      await new Promise(resolve => setImmediate(resolve));
    }
  }
}
```

## Monitoring

### Metrics Collection

Track performance metrics:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const startTime = Date.now();
  
  try {
    await this.process(context.job.data);
    
    const duration = Date.now() - startTime;
    logger.info('Job processed', {
      jobId: context.job.id,
      duration,
      status: 'success',
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Job failed', {
      jobId: context.job.id,
      duration,
      status: 'failure',
    });
    throw error;
  }
}
```

### Health Monitoring

Monitor service health:

```typescript
const health = serviceHealthChecker.getSystemHealth();
if (health.overall !== HealthStatus.HEALTHY) {
  // Alert or take action
}
```

## Best Practices

### 1. Start Conservative
- Begin with lower concurrency
- Monitor and adjust
- Increase gradually

### 2. Monitor Metrics
- Track processing times
- Monitor queue sizes
- Watch error rates

### 3. Optimize Incrementally
- Profile first
- Optimize bottlenecks
- Measure improvements

### 4. Use Appropriate Configs
- Match config to job type
- Don't over-configure
- Use presets when possible

## Performance Checklist

- [ ] Concurrency set appropriately
- [ ] Rate limits configured
- [ ] Timeouts reasonable
- [ ] Queue size limited
- [ ] Services lazy-loaded if heavy
- [ ] Connections pooled
- [ ] Expensive operations cached
- [ ] Parallel processing used
- [ ] Memory managed properly
- [ ] Metrics tracked
- [ ] Health monitored

