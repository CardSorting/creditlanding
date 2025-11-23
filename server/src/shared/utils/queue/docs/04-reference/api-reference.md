# API Reference

> **Complete API documentation for the queue system**

---

## 📋 Table of Contents

- [Overview](#overview)
- [QueueManager](#queuemanager)
- [InMemoryQueue](#inmemoryqueue)
- [BaseJobProcessor](#basejobprocessor)
- [ServiceLocator](#servicelocator)
- [ServiceFactory](#servicefactory)
- [ErrorHandler](#errorhandler)
- [JobValidator](#jobvalidator)
- [QueueConfigurationBuilder](#queueconfigurationbuilder)
- [ServiceHealthChecker](#servicehealthchecker)
- [Types](#types)
- [Related Documentation](#related-documentation)

---

## Overview

Complete API reference for all queue system components.

---

## QueueManager

### `getQueue(name: string, options?: QueueOptions): InMemoryQueue`

Get or create a queue.

**Parameters**:
- `name`: Queue name
- `options`: Optional queue options

**Returns**: `InMemoryQueue` instance

**Example**:
```typescript
const queue = QueueManager.getQueue('my-queue', {
  concurrency: 5,
  maxAttempts: 3,
});
```

---

### `initialize(): void`

Initialize the queue manager.

**Example**:
```typescript
QueueManager.initialize();
```

---

### `stopAll(): Promise<void>`

Stop all queues gracefully.

**Example**:
```typescript
await QueueManager.stopAll();
```

---

## InMemoryQueue

### `add(id: string, data: T, options?: AddJobOptions): Promise<void>`

Add a job to the queue.

**Parameters**:
- `id`: Job ID
- `data`: Job data
- `options`: Optional job options

**Example**:
```typescript
await queue.add('job-1', { userId: 'user-123' });
```

---

### `process(name: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void`

Register a processor for the queue.

**Parameters**:
- `name`: Processor name
- `processor`: Processor instance
- `middleware`: Optional middleware array

**Example**:
```typescript
queue.process('my-processor', new MyProcessor(), [loggingMiddleware()]);
```

---

## BaseJobProcessor

### `process(job: Job<T>): Promise<void>`

Process a job (template method).

**Parameters**:
- `job`: Job to process

**Example**:
```typescript
await processor.process(job);
```

---

### `getJobName(): string`

Get job processor name (abstract, must implement).

**Returns**: Processor name string

---

### `executeJob(context: JobExecutionContext<T>): Promise<void>`

Execute job logic (abstract, must implement).

**Parameters**:
- `context`: Job execution context

---

### `getService<T>(serviceName: string): T`

Get service from ServiceLocator.

**Parameters**:
- `serviceName`: Service name

**Returns**: Service instance

**Example**:
```typescript
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
```

---

## ServiceLocator

### `register<T>(name: string, service: T, type?: string): void`

Register a service.

**Parameters**:
- `name`: Service name
- `service`: Service instance
- `type`: Optional type information

**Example**:
```typescript
ServiceLocator.register(ServiceNames.MY_SERVICE, myService);
```

---

### `get<T>(name: string): T`

Get a service (throws if not found).

**Parameters**:
- `name`: Service name

**Returns**: Service instance

**Example**:
```typescript
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

---

### `getOptional<T>(name: string): T | undefined`

Get a service (returns undefined if not found).

**Parameters**:
- `name`: Service name

**Returns**: Service instance or undefined

---

### `has(name: string): boolean`

Check if service is registered.

**Parameters**:
- `name`: Service name

**Returns**: True if registered

---

## ServiceFactory

### `register<T>(registration: ServiceRegistration<T>): void`

Register a service.

**Parameters**:
- `registration`: Service registration

---

### `registerAll(registrations: ServiceRegistration[]): void`

Register multiple services.

**Parameters**:
- `registrations`: Array of service registrations

---

### `get<T>(name: string): Promise<T>`

Get service (creates if needed).

**Parameters**:
- `name`: Service name

**Returns**: Service instance

---

### `initializeAll(): Promise<void>`

Initialize all non-lazy services.

---

## ErrorHandler

### `classify(error: unknown, context?: { jobId?: string; operation?: string }): ErrorClassification`

Classify an error.

**Parameters**:
- `error`: Error to classify
- `context`: Optional context

**Returns**: Error classification

---

### `handle(error: unknown, context: { jobId?: string; operation?: string; jobName?: string }): Promise<{ shouldRetry: boolean; handled: boolean }>`

Handle an error.

**Parameters**:
- `error`: Error to handle
- `context`: Error context

**Returns**: Handling result

---

## JobValidator

### `validate<T>(job: Job<T>, config: ValidatorConfig<T>): ValidationResult`

Validate job data.

**Parameters**:
- `job`: Job to validate
- `config`: Validation configuration

**Returns**: Validation result

---

### `fieldType<T, K extends keyof T>(field: K, type: 'string' | 'number' | 'boolean' | 'object' | 'array'): ValidationRule<T>`

Create field type validation rule.

---

### `stringLength<T, K extends keyof T>(field: K, min?: number, max?: number): ValidationRule<T>`

Create string length validation rule.

---

### `numericRange<T, K extends keyof T>(field: K, min?: number, max?: number): ValidationRule<T>`

Create numeric range validation rule.

---

### `custom<T>(predicate: (data: T, job: Job<T>) => boolean, errorMessage: string): ValidationRule<T>`

Create custom validation rule.

---

## QueueConfigurationBuilder

### Builder Methods

- `.concurrency(value: number): this`
- `.maxAttempts(value: number): this`
- `.timeout(value: number): this`
- `.rateLimit(max: number, window: number): this`
- `.deadLetterQueue(enabled: boolean): this`
- `.metrics(enabled: boolean): this`
- `.circuitBreaker(failureThreshold: number, resetTimeout: number): this`
- `.deduplication(enabled: boolean, ttl?: number): this`
- `.maxQueueSize(value: number): this`
- `.build(): QueueOptions`

### Static Presets

- `QueueConfigurationBuilder.compute(): QueueOptions`
- `QueueConfigurationBuilder.notification(): QueueOptions`
- `QueueConfigurationBuilder.batch(): QueueOptions`
- `QueueConfigurationBuilder.event(): QueueOptions`
- `QueueConfigurationBuilder.maintenance(): QueueOptions`
- `QueueConfigurationBuilder.file(): QueueOptions`
- `QueueConfigurationBuilder.document(): QueueOptions`
- `QueueConfigurationBuilder.cache(): QueueOptions`

---

## ServiceHealthChecker

### `register(config: ServiceHealthConfig): void`

Register a health check.

---

### `runCheck(serviceName: string): Promise<HealthCheckResult>`

Run a health check.

---

### `getStatus(serviceName: string): HealthCheckResult | undefined`

Get health status.

---

### `isHealthy(serviceName: string): boolean`

Check if service is healthy.

---

### `getSystemHealth(): { overall: HealthStatus; services: Record<string, HealthStatus> }`

Get overall system health.

---

## Types

### `Job<T>`

```typescript
interface Job<T> {
  id: string;
  data: T;
  attempts?: number;
  timeout?: number;
  priority?: number;
}
```

### `JobExecutionContext<T>`

```typescript
interface JobExecutionContext<T> {
  readonly job: Job<T>;
  readonly startTime: number;
  readonly jobName: string;
  result?: any;
}
```

### `ServiceRegistration<T>`

```typescript
interface ServiceRegistration<T> {
  name: string;
  factory: ServiceFactory<T>;
  dependencies?: string[];
  initialize?: (service: T) => Promise<void> | void;
  cleanup?: (service: T) => Promise<void> | void;
  category?: string;
  description?: string;
  critical?: boolean;
  lazy?: boolean;
}
```

---

## Related Documentation

- **[Getting Started](../01-getting-started/README.md)** - Quick start
- **[Core Concepts](../02-core/)** - Understanding the system
- **[How-To Guides](../03-guides/)** - Step-by-step guides

---

**Next Steps**: [Types](./types.md) | [Configuration Options](./configuration-options.md)
