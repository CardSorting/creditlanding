# Getting Started

## Quick Start

This guide will help you get started with the queue system in 5 minutes.

## Installation

The queue system is already integrated into the application. No additional installation is required.

## Basic Usage

### 1. Add a Job to Queue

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

### 2. Create a Job Processor

```typescript
import { BaseJobProcessor, JobExecutionContext } from './shared/utils/queue/jobs';
import { ServiceNames } from './shared/utils/queue/jobs/services';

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
    
    // Get service
    const myService = this.getService<any>(ServiceNames.MY_SERVICE);
    
    // Business logic
    await myService.process(userId, action);
  }
}
```

### 3. Register Processor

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

That's it! The job processor is now registered and ready to process jobs.

## Common Patterns

### Pattern 1: Simple Job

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

```typescript
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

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
    // Validation already done
    const { userId } = context.job.data;
    // Process...
  }
}
```

### Pattern 3: Job with Service

```typescript
export class ServiceJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName() { return 'Service Job'; }
  
  protected async executeJob(context: JobExecutionContext<MyJobData>) {
    // Get service
    const orderService = this.getService<any>(ServiceNames.ORDER_SERVICE);
    
    // Use service
    await orderService.process(context.job.data);
  }
}
```

## Next Steps

1. **Read Architecture**: Understand the system design
2. **Explore Examples**: See existing job processors
3. **Add Your Service**: Register your service in ServiceModuleRegistry
4. **Configure Queue**: Choose appropriate configuration preset
5. **Test**: Write tests for your processor

## Resources

- [Architecture Overview](./01-ARCHITECTURE.md)
- [Job Processors Guide](./03-JOB-PROCESSORS.md)
- [Service Registration](./02-SERVICE-REGISTRATION.md)
- [API Reference](./11-API-REFERENCE.md)

