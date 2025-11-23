# Troubleshooting Guide

## Common Issues

### Service Not Found

**Error**: `Service "service.name" is not registered`

**Causes**:
1. Service not in ServiceModuleRegistry
2. ServiceFactory.initializeAll() not called
3. Service name typo

**Solutions**:
1. Check ServiceModuleRegistry for service
2. Verify initialization in startup
3. Check ServiceNames constant spelling

**Example**:
```typescript
// Check if registered
if (!ServiceLocator.has(ServiceNames.MY_SERVICE)) {
  // Service not registered
}

// Verify initialization
await ServiceFactory.initializeAll();
```

### Circular Dependency

**Error**: `Circular dependency detected involving service "service.name"`

**Causes**:
1. Service A depends on B, B depends on A
2. Longer dependency chain with cycle

**Solutions**:
1. Review dependency chain
2. Break circular dependency
3. Use service composition instead

**Example**:
```typescript
// Bad: Circular
[ServiceNames.SERVICE_A]: {
  dependencies: [ServiceNames.SERVICE_B],
  // ...
},
[ServiceNames.SERVICE_B]: {
  dependencies: [ServiceNames.SERVICE_A], // Circular!
  // ...
},

// Good: Break cycle
[ServiceNames.SERVICE_A]: {
  dependencies: [ServiceNames.SERVICE_B],
  // ...
},
[ServiceNames.SERVICE_B]: {
  // No dependency on A
  // ...
},
```

### Job Not Processing

**Symptoms**:
- Jobs added but not processed
- Queue appears empty

**Causes**:
1. Processor not registered
2. Queue not started
3. Configuration issues

**Solutions**:
1. Verify processor registration
2. Check QueueManager.initialize() called
3. Review queue configuration

**Example**:
```typescript
// Verify processor registered
const queue = QueueManager.getQueue('my-queue');
queue.process('my-processor', new MyProcessor());

// Check queue is active
console.log(queue.getStats());
```

### Validation Errors

**Error**: `Job validation failed: field is required`

**Causes**:
1. Missing required fields
2. Wrong field types
3. Validation rules too strict

**Solutions**:
1. Check job data structure
2. Review validation config
3. Adjust validation rules

**Example**:
```typescript
// Check validation config
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'], // Verify this matches job data
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

### Too Many Retries

**Symptoms**:
- Jobs retrying indefinitely
- Queue stuck

**Causes**:
1. Non-retryable errors marked retryable
2. maxAttempts too high
3. Error classification incorrect

**Solutions**:
1. Use appropriate error types
2. Set maxAttempts correctly
3. Review error classification

**Example**:
```typescript
// Use non-retryable error for validation
throw new JobValidationError('Invalid input', jobId); // Non-retryable

// Set appropriate maxAttempts
const config = QueueConfigurationBuilder.batch()
  .maxAttempts(2) // Lower for non-critical jobs
  .build();
```

### Memory Issues

**Symptoms**:
- High memory usage
- Out of memory errors

**Causes**:
1. Queue size too large
2. Jobs holding references
3. No cleanup

**Solutions**:
1. Set maxQueueSize
2. Clear job references
3. Implement cleanup

**Example**:
```typescript
// Set queue size limit
const config = QueueConfigurationBuilder.batch()
  .maxQueueSize(1000) // Limit queue size
  .build();

// Clear references after processing
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  try {
    await this.process(context.job.data);
  } finally {
    // Clear references
    context.result = undefined;
  }
}
```

### Performance Issues

**Symptoms**:
- Slow job processing
- High CPU usage
- Timeouts

**Causes**:
1. Concurrency too high/low
2. Blocking operations
3. Inefficient processing

**Solutions**:
1. Adjust concurrency
2. Use async operations
3. Optimize processing

**Example**:
```typescript
// Adjust concurrency
const config = QueueConfigurationBuilder.compute()
  .concurrency(3) // Lower for CPU-intensive
  .build();

// Use async operations
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  await Promise.all([
    this.process1(),
    this.process2(),
    this.process3(),
  ]);
}
```

## Debugging Tips

### Enable Debug Logging

```typescript
// Set log level
process.env.LOG_LEVEL = 'debug';

// Check logs
logger.debug('Job processing', { jobId, data });
```

### Check Queue Stats

```typescript
const stats = queue.getStats();
console.log('Queue stats:', stats);
// { pending: 10, processing: 5, completed: 100, failed: 2 }
```

### Monitor Service Health

```typescript
const health = serviceHealthChecker.getSystemHealth();
console.log('System health:', health);
// { overall: 'HEALTHY', services: { ... } }
```

### Trace Job Execution

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  logger.debug('Job started', {
    jobId: context.job.id,
    data: context.job.data,
  });
  
  try {
    await this.process(context.job.data);
    logger.debug('Job completed', { jobId: context.job.id });
  } catch (error) {
    logger.error('Job failed', {
      jobId: context.job.id,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
```

## Getting Help

### Check Logs

1. Review application logs
2. Check error messages
3. Look for stack traces

### Review Documentation

1. Check relevant docs
2. Review examples
3. Check API reference

### Common Solutions

1. **Service Issues**: Check ServiceModuleRegistry
2. **Job Issues**: Check processor registration
3. **Error Issues**: Check error classification
4. **Performance**: Check configuration

## Prevention

### Best Practices

1. **Validate Early**: Catch errors before processing
2. **Use Types**: TypeScript catches many issues
3. **Test Thoroughly**: Unit and integration tests
4. **Monitor**: Watch logs and metrics
5. **Document**: Document complex logic

### Code Reviews

1. Check service registration
2. Verify error handling
3. Review configuration
4. Check test coverage

