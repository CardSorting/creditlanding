# Advanced Patterns

## Overview

This document covers advanced usage patterns and techniques for the queue system.

## Service Composition

### Pattern: Service Chain

Chain multiple services together:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const service1 = this.getService<Service1Type>(ServiceNames.SERVICE_1);
  const service2 = this.getService<Service2Type>(ServiceNames.SERVICE_2);
  const service3 = this.getService<Service3Type>(ServiceNames.SERVICE_3);
  
  const result1 = await service1.process(context.job.data);
  const result2 = await service2.process(result1);
  const result3 = await service3.process(result2);
  
  context.result = result3;
}
```

### Pattern: Parallel Service Calls

Execute services in parallel:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const service1 = this.getService<Service1Type>(ServiceNames.SERVICE_1);
  const service2 = this.getService<Service2Type>(ServiceNames.SERVICE_2);
  
  const [result1, result2] = await Promise.all([
    service1.process(context.job.data),
    service2.process(context.job.data),
  ]);
  
  context.result = { result1, result2 };
}
```

## Conditional Processing

### Pattern: Type-Based Routing

Route to different processors based on type:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const { type, data } = context.job.data;
  
  switch (type) {
    case 'type1':
      await this.processType1(data);
      break;
    case 'type2':
      await this.processType2(data);
      break;
    default:
      throw new JobValidationError(`Unknown type: ${type}`, context.job.id);
  }
}
```

### Pattern: Feature Flags

Use feature flags for conditional logic:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const useNewFeature = process.env.ENABLE_NEW_FEATURE === 'true';
  
  if (useNewFeature) {
    await this.processWithNewFeature(context.job.data);
  } else {
    await this.processLegacy(context.job.data);
  }
}
```

## Batch Processing

### Pattern: Chunked Processing

Process large batches in chunks:

```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  const chunkSize = 100;
  
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    await this.processChunk(chunk);
  }
}
```

### Pattern: Parallel Chunks

Process chunks in parallel:

```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  const chunkSize = 100;
  const chunks: T[][] = [];
  
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  
  await Promise.all(chunks.map(chunk => this.processChunk(chunk)));
}
```

## Error Recovery

### Pattern: Retry with Backoff

Implement custom retry logic:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const maxRetries = 3;
  let attempt = 0;
  
  while (attempt < maxRetries) {
    try {
      await this.process(context.job.data);
      return;
    } catch (error) {
      attempt++;
      if (attempt >= maxRetries) throw error;
      
      const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

### Pattern: Fallback Service

Use fallback service on failure:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  try {
    const primaryService = this.getService<ServiceType>(ServiceNames.PRIMARY_SERVICE);
    await primaryService.process(context.job.data);
  } catch (error) {
    // Fallback to secondary service
    const fallbackService = this.getService<ServiceType>(ServiceNames.FALLBACK_SERVICE);
    await fallbackService.process(context.job.data);
  }
}
```

## Progress Tracking

### Pattern: Progress Updates

Track and report progress:

```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  let processed = 0;
  
  for (const item of items) {
    await this.processItem(item);
    processed++;
    
    // Report progress
    const progress = (processed / items.length) * 100;
    this.onProgress?.(context.job, progress);
  }
}
```

## Resource Management

### Pattern: Connection Pooling

Manage connections efficiently:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const pool = this.getService<any>(ServiceNames.DATABASE_POOL);
  const client = await pool.connect();
  
  try {
    await client.query('SELECT * FROM table');
  } finally {
    client.release(); // Always release
  }
}
```

### Pattern: Timeout Protection

Protect against hanging operations:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const timeout = 30000; // 30 seconds
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new JobTimeoutError('Operation timed out', context.job.id)), timeout)
  );
  
  await Promise.race([
    this.process(context.job.data),
    timeoutPromise,
  ]);
}
```

## Caching Patterns

### Pattern: Cache-Aside

Check cache before processing:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const cache = this.getService<any>(ServiceNames.ADVANCED_CACHE);
  const cacheKey = `job-${context.job.id}`;
  
  // Check cache
  const cached = await cache.get(cacheKey);
  if (cached) {
    context.result = cached;
    return;
  }
  
  // Process and cache
  const result = await this.process(context.job.data);
  await cache.set(cacheKey, result, 3600000); // 1 hour TTL
  context.result = result;
}
```

## Observability Patterns

### Pattern: Custom Metrics

Track custom metrics:

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const startTime = Date.now();
  
  try {
    await this.process(context.job.data);
    
    // Track success metric
    const duration = Date.now() - startTime;
    logger.info('Job processed', {
      jobId: context.job.id,
      duration,
      status: 'success',
    });
  } catch (error) {
    // Track failure metric
    logger.error('Job failed', {
      jobId: context.job.id,
      duration: Date.now() - startTime,
      status: 'failure',
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
```

## Testing Patterns

### Pattern: Service Mocking

Mock services for testing:

```typescript
describe('MyJobProcessor', () => {
  let processor: MyJobProcessor;
  let mockService: jest.Mocked<MyServiceType>;
  
  beforeEach(() => {
    processor = new MyJobProcessor();
    mockService = {
      process: jest.fn().mockResolvedValue({ success: true }),
    } as any;
    
    ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
  });
  
  it('should process job', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 'user-1' },
    };
    
    await processor.process(job);
    
    expect(mockService.process).toHaveBeenCalledWith({ userId: 'user-1' });
  });
});
```

## Performance Optimization

### Pattern: Lazy Service Loading

Load services on demand:

```typescript
// In ServiceModuleRegistry
[ServiceNames.HEAVY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'HeavyService',
  category: 'category',
  description: 'Description',
  lazy: true, // Load on demand
}
```

### Pattern: Connection Reuse

Reuse connections across jobs:

```typescript
// Service maintains connection pool
// Jobs use existing connections
// No connection overhead per job
```

## Security Patterns

### Pattern: Input Sanitization

Sanitize input data:

```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [
      JobValidator.custom(
        (data) => /^[a-z0-9-]+$/.test(data.userId),
        'userId must be alphanumeric'
      ),
      JobValidator.stringLength('userId', 1, 100),
    ],
  };
}
```

### Pattern: Rate Limiting

Implement rate limiting:

```typescript
// Configure in queue options
const config = QueueConfigurationBuilder.notification()
  .rateLimit(100, 60000) // 100 jobs per minute
  .build();
```

## Best Practices Summary

1. **Compose Services**: Chain services for complex operations
2. **Parallel Processing**: Use Promise.all for independent operations
3. **Error Recovery**: Implement fallback strategies
4. **Progress Tracking**: Report progress for long-running jobs
5. **Resource Management**: Always release resources
6. **Caching**: Cache expensive operations
7. **Observability**: Track metrics and logs
8. **Testing**: Mock services for unit tests
9. **Performance**: Use lazy loading and connection pooling
10. **Security**: Validate and sanitize input

