# Quick Reference

> **Common tasks and patterns at a glance**

---

## 🚀 Common Tasks

### Add a Job
```typescript
const queue = QueueManager.getQueue('my-queue');
await queue.add('job-id', { data: 'value' });
```

### Create Processor
```typescript
export class MyProcessor extends BaseJobProcessor<MyData> {
  protected getJobName() { return 'My Job'; }
  protected async executeJob(context: JobExecutionContext<MyData>) {
    // Logic
  }
}
```

### Register Service
```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

### Register Processor
```typescript
// In JobProcessorRegistrations
{
  name: 'My Job',
  queueName: 'my-job',
  processorClass: MyProcessor,
  config: 'batch',
  middleware: 'default',
}
```

---

## 📝 Common Patterns

### Validation
```typescript
protected getValidationConfig(): ValidatorConfig<MyData> {
  return {
    required: ['userId'],
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

### Service Access
```typescript
const service = this.getService<ServiceType>(ServiceNames.MY_SERVICE);
```

### Error Handling
```typescript
throw new JobValidationError('Invalid input', jobId);
throw new JobTimeoutError('Timeout', jobId);
throw new JobProcessorError('Error', jobId, true); // retryable
```

### Configuration
```typescript
config: 'compute'      // CPU-intensive
config: 'notification' // High-throughput
config: 'batch'        // Batch processing
```

---

## 🔗 Quick Links

- [Getting Started](./01-getting-started/README.md)
- [API Reference](./04-reference/api-reference.md)
- [Troubleshooting](./06-operations/troubleshooting.md)
- [Best Practices](./06-operations/best-practices.md)

