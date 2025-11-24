# Best Practices

## Overview

This document outlines industry best practices for using the queue system effectively and maintaining high-quality code.

## Service Registration

### ✅ DO: Use Declarative Configuration

```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

### ❌ DON'T: Manual Factory Functions

```typescript
// Avoid manual factory functions
{
  name: ServiceNames.MY_SERVICE,
  factory: async () => {
    const { MyService } = await import('path/to/service');
    return MyService;
  },
}
```

## Job Processors

### ✅ DO: Extend BaseJobProcessor

```typescript
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    // Business logic
  }
}
```

### ❌ DON'T: Implement QueueProcessor Directly

```typescript
// Avoid implementing QueueProcessor directly
export class MyJobProcessor implements QueueProcessor {
  async process(job: Job): Promise<void> {
    // Missing automatic logging, error handling, etc.
  }
}
```

### ✅ DO: Use Type Safety

```typescript
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { userId } = context.job.data; // Type-safe
  }
}
```

### ❌ DON'T: Use Any Types

```typescript
export class MyJobProcessor extends BaseJobProcessor {
  protected async executeJob(context: JobExecutionContext): Promise<void> {
    const userId = context.job.data.userId; // any type
  }
}
```

## Validation

### ✅ DO: Validate Early

```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

### ❌ DON'T: Validate in executeJob

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  if (!context.job.data.userId) {
    throw new Error('userId required'); // Too late
  }
}
```

## Error Handling

### ✅ DO: Use Specific Error Types

```typescript
throw new JobValidationError('Invalid input', jobId);
throw new JobTimeoutError('Operation timed out', jobId);
throw new JobProcessorError('Operation failed', jobId, true); // retryable
```

### ❌ DON'T: Use Generic Errors

```typescript
throw new Error('Something went wrong'); // No context
```

### ✅ DO: Provide Context

```typescript
throw new JobProcessorError(
  `Failed to process order ${orderId}`,
  jobId,
  true,
  originalError
);
```

### ❌ DON'T: Swallow Errors

```typescript
try {
  await this.process();
} catch (error) {
  // Swallowed - no handling
}
```

## Service Access

### ✅ DO: Use Service Locator

```typescript
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
```

### ❌ DON'T: Direct Imports

```typescript
const { MyService } = await import('path/to/service'); // Not testable
```

## Configuration

### ✅ DO: Use Presets

```typescript
// In JobProcessorRegistrations
config: 'compute' // For compute-intensive jobs
config: 'notification' // For notifications
```

### ❌ DON'T: Recreate Configs

```typescript
// Avoid recreating entire configs
config: {
  concurrency: 3,
  maxAttempts: 3,
  // ... many more properties
}
```

## Logging

### ✅ DO: Store Results in Context

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const result = await this.process();
  context.result = result; // Available for logging
}
```

### ❌ DON'T: Skip Result Tracking

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  await this.process(); // Result not tracked
}
```

## Testing

### ✅ DO: Mock Services

```typescript
const mockService = {
  process: jest.fn().mockResolvedValue({ success: true }),
};
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
```

### ❌ DON'T: Use Real Services in Tests

```typescript
// Avoid using real services in unit tests
const service = await import('path/to/service'); // Real service
```

## Performance

### ✅ DO: Use Appropriate Concurrency

```typescript
// Match concurrency to job type
config: 'compute' // Low concurrency for CPU-intensive
config: 'notification' // High concurrency for I/O
```

### ❌ DON'T: Over-Concurrency

```typescript
// Avoid too high concurrency
concurrency: 1000 // Will overwhelm system
```

### ✅ DO: Set Reasonable Timeouts

```typescript
timeout: 60000 // 1 minute for most jobs
timeout: 600000 // 10 minutes for long-running
```

### ❌ DON'T: No Timeout or Too Long

```typescript
// Avoid no timeout
timeout: undefined // Can hang forever

// Avoid too long timeout
timeout: 3600000 // 1 hour - slow failure detection
```

## Code Organization

### ✅ DO: Group Related Services

```typescript
// In ServiceModuleRegistry
// Order Services
[ServiceNames.ORDER_SERVICE]: { ... },
[ServiceNames.ORDER_ANALYTICS_SERVICE]: { ... },

// AI Services
[ServiceNames.GEMINI_SERVICE]: { ... },
[ServiceNames.AVATAR_SERVICE]: { ... },
```

### ❌ DON'T: Mix Categories

```typescript
// Avoid mixing categories
[ServiceNames.ORDER_SERVICE]: { ... },
[ServiceNames.GEMINI_SERVICE]: { ... },
[ServiceNames.ORDER_ANALYTICS_SERVICE]: { ... },
```

## Documentation

### ✅ DO: Document Complex Logic

```typescript
/**
 * Processes orders with special handling for:
 * - High-value orders (>$1000)
 * - International orders
 * - Express shipping
 */
protected async executeJob(context: JobExecutionContext<OrderJobData>): Promise<void> {
  // Implementation
}
```

### ❌ DON'T: Skip Documentation

```typescript
// Undocumented complex logic
protected async executeJob(context: JobExecutionContext<OrderJobData>): Promise<void> {
  // What does this do?
}
```

## Security

### ✅ DO: Validate Input

```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [
      JobValidator.stringLength('userId', 1, 100),
      JobValidator.custom(
        (data) => /^[a-z0-9-]+$/.test(data.userId),
        'userId must be alphanumeric'
      ),
    ],
  };
}
```

### ❌ DON'T: Trust Input

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  // No validation - security risk
  await this.process(context.job.data.userId);
}
```

## Summary

### Key Principles

1. **Declarative over Imperative**: Use configs, not code
2. **Type Safety**: Use TypeScript types throughout
3. **Early Validation**: Validate before processing
4. **Specific Errors**: Use appropriate error types
5. **Service Locator**: Use dependency injection
6. **Presets**: Use configuration presets
7. **Testing**: Mock services in tests
8. **Documentation**: Document complex logic

### Quick Checklist

- [ ] Service registered in ServiceModuleRegistry
- [ ] Job processor extends BaseJobProcessor
- [ ] Validation configured if needed
- [ ] Appropriate error types used
- [ ] Services accessed via ServiceLocator
- [ ] Configuration preset selected
- [ ] Tests written with mocked services
- [ ] Documentation added for complex logic

