# Core Concepts

> **Essential concepts you need to understand**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Queue System](#queue-system)
- [Job Processors](#job-processors)
- [Service Registration](#service-registration)
- [Error Handling](#error-handling)
- [Validation](#validation)
- [Configuration](#configuration)
- [Next Steps](#next-steps)

---

## Overview

The queue system is built on several core concepts that work together to provide reliable, scalable job processing.

### Key Concepts at a Glance

| Concept | Purpose | Key Benefit |
|---------|---------|-------------|
| **Queue** | Holds jobs waiting to be processed | Asynchronous processing |
| **Job Processor** | Processes individual jobs | Business logic execution |
| **Service Locator** | Provides services to processors | Dependency injection |
| **Error Handler** | Classifies and handles errors | Intelligent retry logic |
| **Validator** | Validates job data | Early error detection |
| **Configuration** | Defines queue behavior | Optimized performance |

---

## Queue System

### What is a Queue?

A queue is a collection of jobs waiting to be processed. Jobs are processed asynchronously, allowing your application to remain responsive.

```
┌─────────────┐
│   Queue     │
│             │
│  Job 1 ────┼───► Processor
│  Job 2 ────┼───► Processor
│  Job 3 ────┼───► Processor
│  Job 4     │
│  Job 5     │
└─────────────┘
```

### Key Features

- ✅ **Asynchronous**: Non-blocking job processing
- ✅ **Retry Logic**: Automatic retries on failure
- ✅ **Concurrency Control**: Process multiple jobs simultaneously
- ✅ **Rate Limiting**: Control processing rate
- ✅ **Circuit Breaker**: Prevent cascading failures

**Learn More:** [Architecture Overview](../02-core/architecture.md)

---

## Job Processors

### What is a Job Processor?

A job processor is a class that processes individual jobs. It contains your business logic.

```typescript
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    // Your business logic here
  }
}
```

### Key Features

- ✅ **Template Method**: Consistent execution pattern
- ✅ **Automatic Logging**: Start, success, failure logs
- ✅ **Error Handling**: Automatic error classification
- ✅ **Validation**: Optional data validation
- ✅ **Service Access**: Type-safe service access

**Learn More:** [Job Processors](../02-core/job-processors.md)

---

## Service Registration

### What is Service Registration?

Service registration provides a centralized way to manage and access application services.

### Declarative Configuration

```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

### Key Features

- ✅ **Declarative**: Simple configuration
- ✅ **Type-Safe**: Full TypeScript support
- ✅ **Dependency Resolution**: Automatic ordering
- ✅ **Lazy Loading**: Load on demand
- ✅ **Single Source of Truth**: Centralized registry

**Learn More:** [Service Registration](../02-core/service-registration.md)

---

## Error Handling

### What is Error Handling?

The error handling system automatically classifies errors and determines retry strategies.

### Automatic Classification

```typescript
// Errors automatically classified
ErrorCategory.NETWORK      // Retryable
ErrorCategory.VALIDATION    // Non-retryable
ErrorCategory.TIMEOUT       // Retryable
ErrorCategory.PERMISSION    // Non-retryable
```

### Key Features

- ✅ **Automatic Classification**: Intelligent error detection
- ✅ **Retry Strategies**: Automatic retry decisions
- ✅ **Severity Levels**: LOW, MEDIUM, HIGH, CRITICAL
- ✅ **Recovery Mechanisms**: Custom recovery functions
- ✅ **External Notifications**: Critical error alerting

**Learn More:** [Error Handling](../02-core/error-handling.md)

---

## Validation

### What is Validation?

Validation ensures job data is correct before processing begins.

### Declarative Validation

```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [
      JobValidator.fieldType('userId', 'string'),
      JobValidator.stringLength('userId', 1, 100),
    ],
  };
}
```

### Key Features

- ✅ **Early Detection**: Fail before processing
- ✅ **Type Safety**: Runtime type checking
- ✅ **Reusable Rules**: Common validation patterns
- ✅ **Clear Messages**: Specific error messages
- ✅ **Automatic**: Runs before executeJob()

**Learn More:** [Validation](../02-core/validation.md)

---

## Configuration

### What is Configuration?

Configuration defines how queues behave (concurrency, retries, timeouts, etc.).

### Preset Configurations

```typescript
// Use presets
config: 'compute'      // For CPU-intensive jobs
config: 'notification' // For high-throughput jobs
config: 'batch'        // For batch processing
```

### Key Features

- ✅ **Presets**: Reusable configurations
- ✅ **Fluent API**: Easy customization
- ✅ **Type-Safe**: Compile-time validation
- ✅ **Validation**: Startup validation
- ✅ **Optimized**: Performance-tuned defaults

**Learn More:** [Configuration](../02-core/configuration.md)

---

## How It All Works Together

```
1. Job Added to Queue
   ↓
2. Job Data Validated (if configured)
   ↓
3. Job Processor Selected
   ↓
4. Services Retrieved (via ServiceLocator)
   ↓
5. Job Executed (executeJob)
   ↓
6. Errors Handled (if any)
   ↓
7. Result Logged
   ↓
8. Metrics Updated
```

---

## Next Steps

### Learn the Details

1. **[Architecture](../02-core/architecture.md)** - Deep dive into system design
2. **[Service Registration](../02-core/service-registration.md)** - How services work
3. **[Job Processors](../02-core/job-processors.md)** - Processor patterns
4. **[Error Handling](../02-core/error-handling.md)** - Error management
5. **[Validation](../02-core/validation.md)** - Data validation
6. **[Configuration](../02-core/configuration.md)** - Queue configuration

### Start Building

1. **[Creating a Job Processor](../03-guides/creating-job-processor.md)** - Step-by-step
2. **[Adding a Service](../03-guides/adding-service.md)** - Service registration
3. **[Configuring Queues](../03-guides/configuring-queues.md)** - Configuration

---

**Ready to build?** → [Creating a Job Processor](../03-guides/creating-job-processor.md)

