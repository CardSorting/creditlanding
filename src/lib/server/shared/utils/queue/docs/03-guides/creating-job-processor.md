# Creating a Job Processor

> **Step-by-step guide to creating a job processor**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Step-by-Step Guide](#step-by-step-guide)
- [Complete Example](#complete-example)
- [Common Patterns](#common-patterns)
- [Best Practices](#best-practices)
- [Testing](#testing)
- [Related Documentation](#related-documentation)

---

## Overview

A job processor is a class that processes individual jobs. This guide walks you through creating one from scratch.

### What You'll Learn

- ✅ How to create a job processor
- ✅ How to add validation
- ✅ How to use services
- ✅ How to handle errors
- ✅ How to register the processor

### Time Required

- **Basic processor**: 5 minutes
- **With validation**: 10 minutes
- **With services**: 15 minutes

---

## Step-by-Step Guide

### Step 1: Define Job Data Interface

Create a TypeScript interface for your job data:

```typescript
export interface MyJobData {
  userId: string;
  orderId: string;
  action: 'create' | 'update' | 'delete';
  metadata?: Record<string, any>;
}
```

**Best Practices**:
- ✅ Use descriptive names
- ✅ Make optional fields explicit with `?`
- ✅ Use union types for enums
- ✅ Add JSDoc comments for complex fields

---

### Step 2: Create Processor Class

Create a class extending `BaseJobProcessor`:

```typescript
import { BaseJobProcessor, JobExecutionContext } from '../BaseJobProcessor';

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { job } = context;
    const { userId, orderId, action, metadata } = job.data;
    
    // Your business logic here
    console.log(`Processing ${action} for user ${userId}, order ${orderId}`);
  }
}
```

**Key Points**:
- ✅ Extend `BaseJobProcessor<YourDataType>`
- ✅ Implement `getJobName()` for logging
- ✅ Implement `executeJob()` with business logic
- ✅ Access job data via `context.job.data`

---

### Step 3: Add Validation (Optional)

Add validation to catch errors early:

```typescript
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected getValidationConfig(): ValidatorConfig<MyJobData> {
    return {
      required: ['userId', 'orderId', 'action'],
      rules: [
        JobValidator.fieldType('userId', 'string'),
        JobValidator.stringLength('userId', 1, 100),
        JobValidator.fieldType('orderId', 'string'),
        JobValidator.fieldType('action', 'string'),
        JobValidator.custom(
          (data) => ['create', 'update', 'delete'].includes(data.action),
          'action must be one of: create, update, delete'
        ),
      ],
    };
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    // Validation already done - data is guaranteed valid
    const { userId, orderId, action } = context.job.data;
    // Process...
  }
}
```

**Benefits**:
- ✅ Fail fast on invalid data
- ✅ Clear error messages
- ✅ Type safety at runtime

---

### Step 4: Use Services (Optional)

Access services via ServiceLocator:

```typescript
import { ServiceNames } from '../services/ServiceLocator';

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { userId, orderId } = context.job.data;
    
    // Get service (type-safe)
    const orderService = this.getService<any>(ServiceNames.ORDER_SERVICE);
    
    // Use service
    await orderService.processOrder(userId, orderId);
  }
}
```

**Benefits**:
- ✅ Type-safe service access
- ✅ Easy to mock in tests
- ✅ Centralized service management

---

### Step 5: Register Processor

Register in `JobProcessorRegistrations.ts`:

```typescript
{
  name: 'My Job',
  queueName: 'my-job',
  processorClass: MyJobProcessor,
  config: 'batch',        // Preset configuration
  middleware: 'default',  // Preset middleware
  description: 'Processes my custom jobs',
}
```

**Configuration Presets**:
- `'compute'` - CPU-intensive jobs
- `'notification'` - High-throughput jobs
- `'batch'` - Batch processing
- `'event'` - Event-driven jobs
- `'maintenance'` - Maintenance tasks
- `'file'` - File operations
- `'document'` - Document generation
- `'cache'` - Cache operations

---

## Complete Example

### Full Implementation

```typescript
import { BaseJobProcessor, JobExecutionContext } from '../BaseJobProcessor';
import { ServiceNames } from '../services/ServiceLocator';
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

// 1. Define job data interface
export interface OrderProcessingJobData {
  orderId: string;
  userId: string;
  action: 'process' | 'cancel' | 'refund';
  amount?: number;
}

// 2. Create processor
export class OrderProcessingJobProcessor extends BaseJobProcessor<OrderProcessingJobData> {
  // 3. Implement getJobName
  protected getJobName(): string {
    return 'Order Processing';
  }

  // 4. Add validation (optional)
  protected getValidationConfig(): ValidatorConfig<OrderProcessingJobData> {
    return {
      required: ['orderId', 'userId', 'action'],
      rules: [
        JobValidator.fieldType('orderId', 'string'),
        JobValidator.stringLength('orderId', 1, 100),
        JobValidator.fieldType('userId', 'string'),
        JobValidator.fieldType('action', 'string'),
        JobValidator.custom(
          (data) => ['process', 'cancel', 'refund'].includes(data.action),
          'action must be one of: process, cancel, refund'
        ),
        JobValidator.numericRange('amount', 0, 1000000), // If amount provided
      ],
    };
  }

  // 5. Implement executeJob
  protected async executeJob(context: JobExecutionContext<OrderProcessingJobData>): Promise<void> {
    const { orderId, userId, action, amount } = context.job.data;
    
    // Get services
    const orderService = this.getService<any>(ServiceNames.ORDER_SERVICE);
    const notificationService = this.getService<any>(ServiceNames.ORDER_NOTIFICATION_SERVICE);
    
    // Business logic
    switch (action) {
      case 'process':
        await orderService.processOrder(orderId, userId);
        await notificationService.sendOrderConfirmation(userId, orderId);
        break;
      case 'cancel':
        await orderService.cancelOrder(orderId);
        await notificationService.sendCancellationNotice(userId, orderId);
        break;
      case 'refund':
        await orderService.refundOrder(orderId, amount);
        await notificationService.sendRefundNotice(userId, orderId, amount);
        break;
    }
    
    // Store result for logging
    context.result = {
      processed: true,
      action,
      orderId,
    };
  }
}
```

### Registration

```typescript
// In JobProcessorRegistrations.ts
{
  name: 'Order Processing',
  queueName: 'order-processing',
  processorClass: OrderProcessingJobProcessor,
  config: 'batch',
  middleware: 'default',
  description: 'Processes order operations (process, cancel, refund)',
}
```

---

## Common Patterns

### Pattern 1: Simple Job

**Use case**: Basic processing without validation or services

```typescript
export class SimpleJobProcessor extends BaseJobProcessor<{ data: string }> {
  protected getJobName() { return 'Simple Job'; }
  
  protected async executeJob(context: JobExecutionContext<{ data: string }>) {
    console.log(context.job.data.data);
  }
}
```

---

### Pattern 2: Validated Job

**Use case**: Validate data before processing

```typescript
export class ValidatedJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Validated Job'; }
  
  protected getValidationConfig(): ValidatorConfig<MyJobData> {
    return {
      required: ['userId'],
      rules: [
        JobValidator.fieldType('userId', 'string'),
        JobValidator.stringLength('userId', 1, 100),
      ],
    };
  }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    // Data validated - safe to use
    const { userId } = context.job.data;
    // Process...
  }
}
```

---

### Pattern 3: Service-Based Job

**Use case**: Use application services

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

### Pattern 4: Batch Processing

**Use case**: Process multiple items

```typescript
export class BatchJobProcessor extends BaseJobProcessor<{ items: Item[] }> {
  protected getJobName() { return 'Batch Job'; }
  
  protected async executeJob(context: JobExecutionContext<{ items: Item[] }>) {
    const { items } = context.job.data;
    
    for (const item of items) {
      await this.processItem(item);
    }
    
    context.result = { processed: items.length };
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

### ✅ DO: Store Results

```typescript
// Good: Store result
context.result = { processed: true, count: 10 };
```

### ❌ DON'T: Skip Result Tracking

```typescript
// Bad: No result tracking
// Result not available for logging
```

---

## Testing

### Unit Test Example

```typescript
import { MyJobProcessor } from './MyJobProcessor';
import { ServiceNames } from '../services/ServiceLocator';
import type { Job } from '../../types';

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
  
  afterEach(() => {
    ServiceLocator.clear();
  });
  
  it('should process job successfully', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 'user-1', action: 'test' },
    };
    
    await processor.process(job);
    
    expect(mockService.process).toHaveBeenCalledWith('user-1', 'test');
  });
  
  it('should handle validation errors', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: {}, // Missing required fields
    };
    
    await expect(processor.process(job)).rejects.toThrow();
  });
});
```

---

## Related Documentation

### Core Concepts
- **[Job Processors](../02-core/job-processors.md)** - Detailed processor guide
- **[Service Registration](../02-core/service-registration.md)** - Using services
- **[Error Handling](../02-core/error-handling.md)** - Error management
- **[Validation](../02-core/validation.md)** - Data validation

### Reference
- **[API Reference](../04-reference/api-reference.md)** - Complete API
- **[Best Practices](../06-operations/best-practices.md)** - Industry patterns

### Advanced
- **[Advanced Patterns](../05-advanced/patterns.md)** - Advanced techniques
- **[Testing](../05-advanced/testing.md)** - Testing strategies

---

**Next Steps**: [Adding a Service](./adding-service.md) | [Configuring Queues](./configuring-queues.md)

