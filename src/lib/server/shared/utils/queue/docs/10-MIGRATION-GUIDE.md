# Migration Guide

## Overview

This guide helps you migrate from old patterns to the modern queue system implementation.

## Service Registration Migration

### Before: Manual Registration

```typescript
// Old way
const { MyService } = await import('../../../../domains/my-domain/services/myService');
ServiceLocator.register(ServiceNames.MY_SERVICE, MyService);
```

### After: Declarative Configuration

```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../domains/my-domain/services/myService',
  exportName: 'MyService',
  category: 'my-domain',
  description: 'My service description',
}
```

**Benefits**:
- ✅ 95% less code
- ✅ Automatic dependency resolution
- ✅ Single source of truth
- ✅ Type-safe

## Job Processor Migration

### Before: Manual Implementation

```typescript
// Old way
export class MyJobProcessor implements QueueProcessor {
  async process(job: Job<MyJobData>): Promise<void> {
    const startTime = Date.now();
    logger.info('Job started', { jobId: job.id });
    
    try {
      // Business logic
      await this.processJob(job.data);
      
      logger.info('Job completed', {
        jobId: job.id,
        duration: Date.now() - startTime,
      });
    } catch (error) {
      logger.error('Job failed', {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
  
  private async processJob(data: MyJobData): Promise<void> {
    // Business logic
  }
}
```

### After: BaseJobProcessor

```typescript
// New way
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    // Business logic only
    await this.processJob(context.job.data);
  }
  
  private async processJob(data: MyJobData): Promise<void> {
    // Business logic
  }
}
```

**Benefits**:
- ✅ 70% less code
- ✅ Automatic logging
- ✅ Automatic error handling
- ✅ Consistent patterns

## Error Handling Migration

### Before: Manual Error Handling

```typescript
// Old way
try {
  await this.process();
} catch (error) {
  if (error instanceof Error) {
    if (error.message.includes('network')) {
      // Retry logic
      throw error;
    } else if (error.message.includes('timeout')) {
      // Timeout handling
      throw error;
    }
  }
  logger.error('Error', { error });
  throw error;
}
```

### After: Automatic Error Handling

```typescript
// New way - automatic in BaseJobProcessor
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  // Errors automatically classified and handled
  await this.process();
}

// Or use specific error types
throw new JobValidationError('Invalid input', jobId);
throw new JobTimeoutError('Operation timed out', jobId);
```

**Benefits**:
- ✅ Automatic classification
- ✅ Consistent handling
- ✅ Better error messages
- ✅ Retry strategies

## Validation Migration

### Before: Manual Validation

```typescript
// Old way
async process(job: Job<MyJobData>): Promise<void> {
  if (!job.data.userId) {
    throw new Error('userId is required');
  }
  if (typeof job.data.userId !== 'string') {
    throw new Error('userId must be a string');
  }
  if (job.data.userId.length < 1 || job.data.userId.length > 100) {
    throw new Error('userId length invalid');
  }
  
  // Business logic
}
```

### After: Declarative Validation

```typescript
// New way
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [
      JobValidator.fieldType('userId', 'string'),
      JobValidator.stringLength('userId', 1, 100),
    ],
  };
}

protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  // Validation already done
  // Business logic
}
```

**Benefits**:
- ✅ Declarative validation
- ✅ Reusable rules
- ✅ Early failure
- ✅ Clear error messages

## Service Access Migration

### Before: Dynamic Imports

```typescript
// Old way
async process(job: Job<MyJobData>): Promise<void> {
  const { MyService } = await import('../../../../services/myService');
  await MyService.process(job.data);
}
```

### After: Service Locator

```typescript
// New way
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const myService = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
  await myService.process(context.job.data);
}
```

**Benefits**:
- ✅ Type-safe
- ✅ Testable (mockable)
- ✅ Centralized
- ✅ No dynamic imports

## Configuration Migration

### Before: Verbose Configuration

```typescript
// Old way
const config: QueueOptions = {
  concurrency: 3,
  maxAttempts: 3,
  retryDelay: 10000,
  retryBackoff: true,
  defaultTimeout: 600000,
  rateLimit: { max: 10, window: 60000 },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000,
  },
  maxQueueSize: 1000,
};
```

### After: Preset Configuration

```typescript
// New way
config: 'compute' // In JobProcessorRegistrations

// Or custom
const config = QueueConfigurationBuilder.compute()
  .concurrency(5) // Override if needed
  .build();
```

**Benefits**:
- ✅ 90% less code
- ✅ Type-safe
- ✅ Reusable presets
- ✅ Better readability

## Step-by-Step Migration

### Step 1: Register Service

1. Add service to `ServiceModuleRegistry`
2. Remove old manual registration
3. Test service access

### Step 2: Update Job Processor

1. Extend `BaseJobProcessor`
2. Implement `getJobName()` and `executeJob()`
3. Remove manual logging/error handling
4. Update service access to use `getService()`

### Step 3: Add Validation

1. Implement `getValidationConfig()` if needed
2. Remove manual validation
3. Test validation errors

### Step 4: Update Configuration

1. Replace verbose config with preset
2. Customize only if needed
3. Test queue behavior

### Step 5: Update Error Handling

1. Replace generic errors with specific types
2. Remove manual error classification
3. Test error scenarios

## Common Migration Issues

### Issue 1: Service Not Found

**Problem**: `Service "service.name" is not registered`

**Solution**:
1. Check ServiceModuleRegistry
2. Verify ServiceFactory.initializeAll() called
3. Check service name spelling

### Issue 2: Type Errors

**Problem**: TypeScript errors after migration

**Solution**:
1. Add type annotations
2. Use generic types
3. Check interface definitions

### Issue 3: Validation Not Working

**Problem**: Validation not running

**Solution**:
1. Implement `getValidationConfig()`
2. Check return type
3. Verify validation rules

### Issue 4: Errors Not Classified

**Problem**: Errors classified as UNKNOWN

**Solution**:
1. Use specific error types
2. Check error messages
3. Add custom classification if needed

## Testing Migration

### Before Migration

```typescript
// Old test
describe('MyJobProcessor', () => {
  it('should process job', async () => {
    const processor = new MyJobProcessor();
    const job = { id: '1', data: { userId: 'user-1' } };
    await processor.process(job);
    // Assertions
  });
});
```

### After Migration

```typescript
// New test - same structure, but with mocked services
describe('MyJobProcessor', () => {
  beforeEach(() => {
    // Mock services
    ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
  });
  
  it('should process job', async () => {
    const processor = new MyJobProcessor();
    const job = { id: '1', data: { userId: 'user-1' } };
    await processor.process(job);
    // Assertions
  });
});
```

## Rollback Plan

If migration causes issues:

1. **Keep Old Code**: Don't delete old code immediately
2. **Feature Flag**: Use feature flags to switch between old/new
3. **Gradual Migration**: Migrate one service/processor at a time
4. **Monitor**: Watch for errors after migration
5. **Test**: Thoroughly test before full migration

## Migration Checklist

- [ ] Services registered in ServiceModuleRegistry
- [ ] Job processors extend BaseJobProcessor
- [ ] Validation configured (if needed)
- [ ] Error handling updated
- [ ] Service access uses ServiceLocator
- [ ] Configuration uses presets
- [ ] Tests updated with mocked services
- [ ] Documentation updated
- [ ] Old code removed (after verification)

## Support

If you encounter issues during migration:

1. Check this guide
2. Review existing implementations
3. Check error messages
4. Review logs
5. Ask for help

