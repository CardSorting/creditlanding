# Getting Started

> **Get up and running with the queue system in 5 minutes**

---

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Basic Usage](#basic-usage)
- [Common Patterns](#common-patterns)
- [Next Steps](#next-steps)
- [Related Documentation](#related-documentation)

---

## 🚀 Quick Start

### Prerequisites

The queue system is already integrated into the application. No additional installation is required.

### 5-Minute Setup

1. **Add a job to the queue** (30 seconds)
2. **Create a job processor** (2 minutes)
3. **Register the processor** (30 seconds)
4. **Test it** (2 minutes)

---

## Basic Usage

### Step 1: Add a Job to Queue

```typescript
import { QueueManager } from './shared/utils/queue';

// Get queue
const queue = QueueManager.getQueue('my-queue');

// Add job
await queue.add('job-id', {
  userId: 'user-123',
  action: 'process',
});
```

**What this does:**
- Gets or creates a queue named `'my-queue'`
- Adds a job with ID `'job-id'` and data
- Job will be processed asynchronously

### Step 2: Create a Job Processor

```typescript
import { BaseJobProcessor, JobExecutionContext } from './shared/utils/queue/jobs';
import { ServiceNames } from './shared/utils/queue/jobs/services';

// Define job data interface
export interface MyJobData {
  userId: string;
  action: string;
}

// Create processor
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    const { userId, action } = context.job.data;
    
    // Get service (type-safe)
    const myService = this.getService<any>(ServiceNames.MY_SERVICE);
    
    // Business logic
    await myService.process(userId, action);
  }
}
```

**Key Points:**
- Extend `BaseJobProcessor<T>` with your job data type
- Implement `getJobName()` for logging
- Implement `executeJob()` with your business logic
- Use `getService()` for type-safe service access

### Step 3: Register Processor

In `server/src/shared/utils/queue/jobs/registry/JobProcessorRegistrations.ts`:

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

**That's it!** The processor is now registered and will automatically process jobs.

---

## Common Patterns

### Pattern 1: Simple Job

**Use case**: Basic job processing without validation or services

```typescript
// Add job
await queue.add('job-1', { data: 'value' });

// Processor
export class SimpleJobProcessor extends BaseJobProcessor<{ data: string }> {
  protected getJobName() { return 'Simple Job'; }
  
  protected async executeJob(context: JobExecutionContext<{ data: string }>) {
    console.log(context.job.data.data);
  }
}
```

### Pattern 2: Job with Validation

**Use case**: Validate job data before processing

```typescript
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

export class ValidatedJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Validated Job'; }
  
  // Add validation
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
    // Validation already done - data is guaranteed valid
    const { userId } = context.job.data;
    // Process...
  }
}
```

**Benefits:**
- ✅ Automatic validation before processing
- ✅ Clear error messages
- ✅ Fail fast on invalid data

### Pattern 3: Job with Service

**Use case**: Use application services in job processing

```typescript
export class ServiceJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Service Job'; }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    // Get service (type-safe, testable)
    const orderService = this.getService<any>(ServiceNames.ORDER_SERVICE);
    
    // Use service
    await orderService.process(context.job.data);
  }
}
```

**Benefits:**
- ✅ Type-safe service access
- ✅ Easy to mock in tests
- ✅ Centralized service management

---

## Next Steps

### 1. Understand the Architecture
📖 **[Architecture Overview](../02-core/architecture.md)**
- System design
- Core components
- Design patterns

### 2. Learn Core Concepts
📚 **[Core Concepts](./core-concepts.md)**
- Service registration
- Job processors
- Error handling
- Validation

### 3. Explore Examples
🔍 Check existing job processors:
- `OrderNotificationJobProcessor`
- `DocumentGenerationJobProcessor`
- `AnalyticsJobProcessor`

### 4. Add Your Service
🛠️ **[Adding a Service](../03-guides/adding-service.md)**
- Register in ServiceModuleRegistry
- Use in job processors

### 5. Configure Your Queue
⚙️ **[Configuring Queues](../03-guides/configuring-queues.md)**
- Choose preset configuration
- Customize if needed

### 6. Write Tests
🧪 **[Testing Strategies](../03-guides/testing-strategies.md)**
- Unit testing
- Integration testing
- Mocking services

---

## Related Documentation

### Core Concepts
- **[Service Registration](../02-core/service-registration.md)** - How services work
- **[Job Processors](../02-core/job-processors.md)** - Processor patterns
- **[Error Handling](../02-core/error-handling.md)** - Error management
- **[Validation](../02-core/validation.md)** - Data validation

### How-To Guides
- **[Creating a Job Processor](../03-guides/creating-job-processor.md)** - Detailed guide
- **[Adding a Service](../03-guides/adding-service.md)** - Service registration
- **[Configuring Queues](../03-guides/configuring-queues.md)** - Configuration guide

### Reference
- **[API Reference](../04-reference/api-reference.md)** - Complete API docs
- **[Best Practices](../06-operations/best-practices.md)** - Industry patterns

---

## Quick Reference

| Task | Document | Time |
|------|----------|------|
| Create processor | [Creating Job Processor](../03-guides/creating-job-processor.md) | 5 min |
| Add service | [Adding Service](../03-guides/adding-service.md) | 2 min |
| Configure queue | [Configuring Queues](../03-guides/configuring-queues.md) | 3 min |
| Handle errors | [Error Handling](../02-core/error-handling.md) | 10 min |
| Write tests | [Testing Strategies](../03-guides/testing-strategies.md) | 15 min |

---

**Ready to dive deeper?** → [Core Concepts](./core-concepts.md) | [Architecture](../02-core/architecture.md)

