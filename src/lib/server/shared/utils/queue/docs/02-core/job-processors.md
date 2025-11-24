# Job Processors

> **Core business logic components for job processing**

---

## 📋 Table of Contents

- [Overview](#overview)
- [BaseJobProcessor](#basejobprocessor)
- [Creating a Processor](#creating-a-processor)
- [Required Methods](#required-methods)
- [Optional Methods](#optional-methods)
- [Job Execution Context](#job-execution-context)
- [Service Access](#service-access)
- [Error Handling](#error-handling)
- [Validation](#validation)
- [Logging](#logging)
- [Common Patterns](#common-patterns)
- [Best Practices](#best-practices)
- [Testing](#testing)
- [Related Documentation](#related-documentation)

---

## Overview

Job processors are the **core business logic components** of the queue system. They extend `BaseJobProcessor` to provide consistent execution patterns, error handling, and logging.

### Key Features

| Feature | Benefit |
|---------|---------|
| **Template Method** | Consistent execution pattern |
| **Automatic Logging** | Start, success, failure logs |
| **Error Handling** | Automatic error classification |
| **Validation** | Optional data validation |
| **Service Access** | Type-safe service access |

---

## BaseJobProcessor

### Location
`jobs/BaseJobProcessor.ts`

### Purpose
Abstract base class providing:
- ✅ Template method pattern for job execution
- ✅ Automatic logging (start, success, failure)
- ✅ Error handling and classification
- ✅ Timing and duration calculation
- ✅ Validation integration
- ✅ Service access helpers

### Basic Structure

```typescript
export abstract class BaseJobProcessor<T = any> {
  // Required: Implement these
  protected abstract getJobName(): string;
  protected abstract executeJob(context: JobExecutionContext<T>): Promise<void>;
  
  // Optional: Override these
  protected getValidationConfig(): ValidatorConfig<T> | undefined { return undefined; }
  protected getJobMetadata(job: Job<T>): Record<string, any> { return {}; }
  protected getResultMetadata(context: JobExecutionContext<T>): JobResultMetadata { return {}; }
  protected shouldRetryOnError(error: unknown, context: JobExecutionContext<T>): boolean { return true; }
  
  // Helpers: Use these
  protected getService<T>(serviceName: string): T;
  protected getOptionalService<T>(serviceName: string): T | undefined;
}
```

---

## Creating a Processor

### Minimal Example

```typescript
import { BaseJobProcessor, JobExecutionContext } from '../BaseJobProcessor';

export interface MyJobData {
  userId: string;
  action: string;
}

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { userId, action } = context.job.data;
    // Business logic here
    console.log(`Processing ${action} for user ${userId}`);
  }
}
```

**Learn More**: [Creating a Job Processor Guide](../03-guides/creating-job-processor.md)

---

## Required Methods

### `getJobName()`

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

**Best Practices**:
- ✅ Use descriptive names
- ✅ Keep it concise
- ✅ Match processor purpose

---

### `executeJob()`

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

**Best Practices**:
- ✅ Keep business logic focused
- ✅ Use services via `getService()`
- ✅ Store results in `context.result`
- ✅ Handle errors appropriately

---

## Optional Methods

### `getValidationConfig()`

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

**Learn More**: [Validation](../02-core/validation.md)

---

### `getJobMetadata()`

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

---

### `getResultMetadata()`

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

---

### `shouldRetryOnError()`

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

---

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

---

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

**Learn More**: [Service Registration](../02-core/service-registration.md)

---

## Error Handling

### Custom Error Types

```typescript
// Validation error (non-retryable)
throw new JobValidationError('Invalid input', jobId);

// Timeout error (retryable)
throw new JobTimeoutError('Operation timed out', jobId);

// Generic error
throw new JobProcessorError('Operation failed', jobId, true); // retryable
```

**Learn More**: [Error Handling](../02-core/error-handling.md)

---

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

**Learn More**: [Validation](../02-core/validation.md)

---

## Logging

### Automatic Logging

BaseJobProcessor automatically logs:
- ✅ Job start (with metadata)
- ✅ Job success (with duration and result)
- ✅ Job failure (with error details)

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

---

## Common Patterns

### Pattern 1: Simple Job

```typescript
export class SimpleJobProcessor extends BaseJobProcessor<{ data: string }> {
  protected getJobName() { return 'Simple Job'; }
  
  protected async executeJob(context: JobExecutionContext<{ data: string }>) {
    console.log(context.job.data.data);
  }
}
```

---

### Pattern 2: Service-Based Job

```typescript
export class ServiceJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Service Job'; }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
    await service.process(context.job.data);
  }
}
```

---

### Pattern 3: Validated Job

```typescript
export class ValidatedJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Validated Job'; }
  
  protected getValidationConfig(): ValidatorConfig<MyJobData> {
    return {
      required: ['userId'],
      rules: [JobValidator.fieldType('userId', 'string')],
    };
  }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    // Validation already done
    const { userId } = context.job.data;
    // Process...
  }
}
```

---

## Best Practices

### ✅ DO: Use Type Safety

```typescript
// Good: Type annotations
export class MyProcessor extends BaseJobProcessor<MyJobData> {
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    const { userId } = context.job.data; // Type-safe
  }
}
```

### ❌ DON'T: Use Any Types

```typescript
// Bad: No types
export class MyProcessor extends BaseJobProcessor {
  protected async executeJob(context: JobExecutionContext) {
    const userId = context.job.data.userId; // any type
  }
}
```

### ✅ DO: Validate Input

```typescript
// Good: Validation config
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

### ❌ DON'T: Validate in executeJob

```typescript
// Bad: Manual validation
protected async executeJob(context: JobExecutionContext<MyJobData>) {
  if (!context.job.data.userId) {
    throw new Error('userId required'); // Too late
  }
}
```

---

## Testing

### Unit Test Example

```typescript
describe('MyJobProcessor', () => {
  let processor: MyJobProcessor;
  
  beforeEach(() => {
    processor = new MyJobProcessor();
    // Mock services
    ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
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

**Learn More**: [Testing Guide](../03-guides/testing-strategies.md)

---

## Related Documentation

### Guides
- **[Creating a Job Processor](../03-guides/creating-job-processor.md)** - Step-by-step guide
- **[Adding a Service](../03-guides/adding-service.md)** - Using services

### Core Concepts
- **[Service Registration](../02-core/service-registration.md)** - Service access
- **[Error Handling](../02-core/error-handling.md)** - Error management
- **[Validation](../02-core/validation.md)** - Data validation

### Reference
- **[API Reference](../04-reference/api-reference.md)** - Complete API
- **[Best Practices](../06-operations/best-practices.md)** - Industry patterns

---

**Next Steps**: [Creating a Job Processor](../03-guides/creating-job-processor.md) | [Error Handling](../02-core/error-handling.md)
