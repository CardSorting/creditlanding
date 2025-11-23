# Job Processors

## Overview

Job processors are the core business logic components of the queue system. They extend `BaseJobProcessor` to provide consistent execution patterns, error handling, and logging.

## BaseJobProcessor

### Location
`jobs/BaseJobProcessor.ts`

### Purpose
Abstract base class providing:
- Template method pattern for job execution
- Automatic logging (start, success, failure)
- Error handling and classification
- Timing and duration calculation
- Validation integration
- Service access helpers

### Required Methods

#### `getJobName()`
Returns the processor name for logging.

```typescript
protected abstract getJobName(): string;
```

**Example**:
```typescript
protected getJobName(): string {
  return 'Order Notification';
}
```

#### `executeJob()`
Implements the business logic.

```typescript
protected abstract executeJob(context: JobExecutionContext<T>): Promise<void>;
```

**Example**:
```typescript
protected async executeJob(context: JobExecutionContext<OrderNotificationJobData>): Promise<void> {
  const { job } = context;
  const { orderId, userId } = job.data;
  
  // Business logic here
  await this.sendNotification(orderId, userId);
}
```

### Optional Methods

#### `getValidationConfig()`
Returns validation configuration for job data.

```typescript
protected getValidationConfig(): ValidatorConfig<T> | undefined {
  return undefined;
}
```

**Example**:
```typescript
protected getValidationConfig(): ValidatorConfig<OrderNotificationJobData> {
  return {
    required: ['orderId', 'userId'],
    rules: [
      JobValidator.fieldType('orderId', 'string'),
      JobValidator.fieldType('userId', 'string'),
    ],
  };
}
```

#### `getJobMetadata()`
Returns additional metadata for logging.

```typescript
protected getJobMetadata(job: Job<T>): Record<string, any> {
  return {};
}
```

**Example**:
```typescript
protected getJobMetadata(job: Job<OrderNotificationJobData>): Record<string, any> {
  return {
    orderId: job.data.orderId,
    userId: job.data.userId,
  };
}
```

#### `getResultMetadata()`
Returns result metadata for logging.

```typescript
protected getResultMetadata(context: JobExecutionContext<T>): JobResultMetadata {
  return {};
}
```

**Example**:
```typescript
protected getResultMetadata(context: JobExecutionContext<OrderNotificationJobData>): JobResultMetadata {
  return {
    notificationSent: (context as any).notificationSent || false,
  };
}
```

#### `shouldRetryOnError()`
Determines if job should retry on error.

```typescript
protected shouldRetryOnError(error: unknown, context: JobExecutionContext<T>): boolean {
  return true;
}
```

**Example**:
```typescript
protected shouldRetryOnError(error: unknown, context: JobExecutionContext<T>): boolean {
  // Don't retry validation errors
  if (error instanceof JobValidationError) {
    return false;
  }
  // Retry network errors
  if (error instanceof Error && error.message.includes('network')) {
    return true;
  }
  return false;
}
```

## Creating a Job Processor

### Step 1: Define Job Data Interface

```typescript
export interface MyJobData {
  userId: string;
  action: string;
  metadata?: Record<string, any>;
}
```

### Step 2: Create Processor Class

```typescript
import { BaseJobProcessor, JobExecutionContext } from '../BaseJobProcessor';
import { ServiceNames } from '../services/ServiceLocator';
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected getValidationConfig(): ValidatorConfig<MyJobData> {
    return {
      required: ['userId', 'action'],
      rules: [
        JobValidator.fieldType('userId', 'string'),
        JobValidator.stringLength('userId', 1, 100),
        JobValidator.fieldType('action', 'string'),
      ],
    };
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { job } = context;
    const { userId, action, metadata } = job.data;

    // Get service
    const myService = this.getService<any>(ServiceNames.MY_SERVICE);

    // Business logic
    await myService.processAction(userId, action, metadata);
  }
}
```

### Step 3: Register Processor

In `JobProcessorRegistrations.ts`:

```typescript
{
  name: 'My Job',
  queueName: 'my-job',
  processorClass: MyJobProcessor,
  config: 'batch',
  middleware: 'default',
  description: 'Processes my custom jobs',
}
```

## Job Execution Context

### Interface
```typescript
export interface JobExecutionContext<T = any> {
  readonly job: Job<T>;
  readonly startTime: number;
  readonly jobName: string;
  result?: any; // Store job result here for logging
}
```

### Usage
```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const { job, startTime, jobName } = context;
  
  // Access job data
  const data = job.data;
  
  // Calculate duration
  const duration = Date.now() - startTime;
  
  // Store result for logging
  context.result = { success: true };
}
```

## Service Access

### Get Service
```typescript
// Type-safe service access
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
```

### Get Optional Service
```typescript
// Returns undefined if not found
const service = this.getOptionalService<MyServiceType>(ServiceNames.MY_SERVICE);
```

## Error Handling

### Custom Error Types

```typescript
// Validation error (non-retryable)
throw new JobValidationError('Invalid input', job.id);

// Timeout error (retryable)
throw new JobTimeoutError('Operation timed out', job.id);

// Generic error
throw new JobProcessorError('Operation failed', job.id, true); // retryable
```

### Error Classification

Errors are automatically classified by `ErrorHandler`:
- **VALIDATION**: Input validation errors
- **NETWORK**: Network connectivity issues
- **TIMEOUT**: Operation timeouts
- **PERMISSION**: Authorization errors
- **RESOURCE**: Resource exhaustion
- **BUSINESS_LOGIC**: Application logic errors
- **EXTERNAL_SERVICE**: Third-party service failures

## Logging

### Automatic Logging

BaseJobProcessor automatically logs:
- Job start (with metadata)
- Job success (with duration and result)
- Job failure (with error details)

### Custom Logging

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  // Custom log
  logger.info('Processing started', {
    jobId: context.job.id,
    data: context.job.data,
  });
  
  // Business logic
  
  logger.info('Processing completed', {
    jobId: context.job.id,
    result: context.result,
  });
}
```

## Validation

### Built-in Validation

If `getValidationConfig()` is provided, validation runs automatically before job execution.

### Validation Rules

```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId', 'orderId'],
    rules: [
      // Type validation
      JobValidator.fieldType('userId', 'string'),
      JobValidator.fieldType('orderId', 'string'),
      
      // String length
      JobValidator.stringLength('userId', 1, 100),
      
      // Numeric range
      JobValidator.numericRange('amount', 0, 1000000),
      
      // Custom validation
      JobValidator.custom(
        (data) => data.userId.startsWith('user-'),
        'userId must start with "user-"'
      ),
    ],
  };
}
```

## Best Practices

### 1. Use Type Safety
✅ **Good**: Type annotations
```typescript
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { userId } = context.job.data; // Type-safe
  }
}
```

❌ **Bad**: No types
```typescript
export class MyJobProcessor extends BaseJobProcessor {
  protected async executeJob(context: JobExecutionContext): Promise<void> {
    const userId = context.job.data.userId; // any type
  }
}
```

### 2. Validate Input
✅ **Good**: Validation config
```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

❌ **Bad**: Manual validation
```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  if (!context.job.data.userId) {
    throw new Error('userId required'); // Inconsistent
  }
}
```

### 3. Use Service Locator
✅ **Good**: Service locator
```typescript
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
```

❌ **Bad**: Direct imports
```typescript
const { MyService } = await import('path/to/service'); // Not testable
```

### 4. Handle Errors Properly
✅ **Good**: Specific error types
```typescript
if (!data.userId) {
  throw new JobValidationError('userId required', job.id);
}
```

❌ **Bad**: Generic errors
```typescript
throw new Error('Something went wrong'); // No context
```

### 5. Store Results
✅ **Good**: Store result in context
```typescript
context.result = { processed: true, count: 10 };
```

❌ **Bad**: No result tracking
```typescript
// Result not available for logging
```

## Common Patterns

### Batch Processing
```typescript
protected async executeJob(context: JobExecutionContext<BatchJobData>): Promise<void> {
  const { items } = context.job.data;
  
  for (const item of items) {
    await this.processItem(item);
  }
  
  context.result = { processed: items.length };
}
```

### Conditional Processing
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

### Service Composition
```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const service1 = this.getService<Service1Type>(ServiceNames.SERVICE_1);
  const service2 = this.getService<Service2Type>(ServiceNames.SERVICE_2);
  
  const result1 = await service1.process(context.job.data);
  const result2 = await service2.process(result1);
  
  context.result = result2;
}
```

## Testing

### Unit Testing
```typescript
describe('MyJobProcessor', () => {
  let processor: MyJobProcessor;
  
  beforeEach(() => {
    processor = new MyJobProcessor();
  });
  
  it('should process job', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 'user-1', action: 'test' },
    };
    
    await processor.process(job);
    
    // Assertions
  });
});
```

### Mocking Services
```typescript
// Mock service
const mockService = {
  processAction: jest.fn().mockResolvedValue({ success: true }),
};

// Register mock
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);

// Test
await processor.process(job);

expect(mockService.processAction).toHaveBeenCalledWith('user-1', 'test');
```

## Performance Considerations

### Async Operations
- Use `await` for async operations
- Don't block the event loop
- Use Promise.all for parallel operations

### Resource Management
- Close connections after use
- Release resources in finally blocks
- Use connection pooling

### Memory Management
- Don't store large objects in context
- Clear references after use
- Use streaming for large data

