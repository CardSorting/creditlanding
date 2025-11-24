# API Reference

## Overview

Complete API reference for the queue system.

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

### `initialize(): void`

Initialize the queue manager.

**Example**:
```typescript
QueueManager.initialize();
```

### `stopAll(): Promise<void>`

Stop all queues gracefully.

**Example**:
```typescript
await QueueManager.stopAll();
```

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

## BaseJobProcessor

### `process(job: Job<T>): Promise<void>`

Process a job (template method).

**Parameters**:
- `job`: Job to process

**Example**:
```typescript
await processor.process(job);
```

### `getJobName(): string`

Get job processor name (abstract, must implement).

**Returns**: Processor name string

### `executeJob(context: JobExecutionContext<T>): Promise<void>`

Execute job logic (abstract, must implement).

**Parameters**:
- `context`: Job execution context

### `getValidationConfig(): ValidatorConfig<T> | undefined`

Get validation configuration (optional).

**Returns**: Validation config or undefined

### `getService<T>(serviceName: string): T`

Get service from ServiceLocator.

**Parameters**:
- `serviceName`: Service name

**Returns**: Service instance

**Example**:
```typescript
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
```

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

### `get<T>(name: string): T`

Get a service (throws if not found).

**Parameters**:
- `name`: Service name

**Returns**: Service instance

**Example**:
```typescript
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

### `getOptional<T>(name: string): T | undefined`

Get a service (returns undefined if not found).

**Parameters**:
- `name`: Service name

**Returns**: Service instance or undefined

### `has(name: string): boolean`

Check if service is registered.

**Parameters**:
- `name`: Service name

**Returns**: True if registered

### `validateRequired(requiredServices: string[]): { missing: string[]; valid: boolean }`

Validate required services are registered.

**Parameters**:
- `requiredServices`: Array of service names

**Returns**: Validation result

## ServiceFactory

### `register<T>(registration: ServiceRegistration<T>): void`

Register a service.

**Parameters**:
- `registration`: Service registration

**Example**:
```typescript
ServiceFactory.register({
  name: ServiceNames.MY_SERVICE,
  factory: async () => myService,
  category: 'category',
  description: 'Description',
});
```

### `registerAll(registrations: ServiceRegistration[]): void`

Register multiple services.

**Parameters**:
- `registrations`: Array of service registrations

### `get<T>(name: string): Promise<T>`

Get service (creates if needed).

**Parameters**:
- `name`: Service name

**Returns**: Service instance

**Example**:
```typescript
const service = await ServiceFactory.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

### `initializeAll(): Promise<void>`

Initialize all non-lazy services.

**Example**:
```typescript
await ServiceFactory.initializeAll();
```

### `cleanup(): Promise<void>`

Cleanup all services.

**Example**:
```typescript
await ServiceFactory.cleanup();
```

## ErrorHandler

### `classify(error: unknown, context?: { jobId?: string; operation?: string }): ErrorClassification`

Classify an error.

**Parameters**:
- `error`: Error to classify
- `context`: Optional context

**Returns**: Error classification

**Example**:
```typescript
const classification = ErrorHandler.classify(error, { jobId: 'job-1' });
```

### `handle(error: unknown, context: { jobId?: string; operation?: string; jobName?: string }): Promise<{ shouldRetry: boolean; handled: boolean }>`

Handle an error.

**Parameters**:
- `error`: Error to handle
- `context`: Error context

**Returns**: Handling result

**Example**:
```typescript
const result = await ErrorHandler.handle(error, { jobId: 'job-1' });
```

## JobValidator

### `validate<T>(job: Job<T>, config: ValidatorConfig<T>): ValidationResult`

Validate job data.

**Parameters**:
- `job`: Job to validate
- `config`: Validation configuration

**Returns**: Validation result

**Example**:
```typescript
const result = JobValidator.validate(job, {
  required: ['userId'],
  rules: [JobValidator.fieldType('userId', 'string')],
});
```

### `fieldType<T, K extends keyof T>(field: K, type: 'string' | 'number' | 'boolean' | 'object' | 'array'): ValidationRule<T>`

Create field type validation rule.

**Parameters**:
- `field`: Field name
- `type`: Expected type

**Returns**: Validation rule

### `stringLength<T, K extends keyof T>(field: K, min?: number, max?: number): ValidationRule<T>`

Create string length validation rule.

**Parameters**:
- `field`: Field name
- `min`: Minimum length
- `max`: Maximum length

**Returns**: Validation rule

### `numericRange<T, K extends keyof T>(field: K, min?: number, max?: number): ValidationRule<T>`

Create numeric range validation rule.

**Parameters**:
- `field`: Field name
- `min`: Minimum value
- `max`: Maximum value

**Returns**: Validation rule

### `custom<T>(predicate: (data: T, job: Job<T>) => boolean, errorMessage: string): ValidationRule<T>`

Create custom validation rule.

**Parameters**:
- `predicate`: Validation function
- `errorMessage`: Error message

**Returns**: Validation rule

## QueueConfigurationBuilder

### `concurrency(value: number): this`

Set concurrency level.

**Parameters**:
- `value`: Concurrency value

**Returns**: Builder instance

### `maxAttempts(value: number): this`

Set maximum retry attempts.

**Parameters**:
- `value`: Max attempts value

**Returns**: Builder instance

### `timeout(value: number): this`

Set default timeout.

**Parameters**:
- `value`: Timeout in milliseconds

**Returns**: Builder instance

### `rateLimit(max: number, window: number): this`

Set rate limit.

**Parameters**:
- `max`: Maximum jobs
- `window`: Time window in milliseconds

**Returns**: Builder instance

### `build(): QueueOptions`

Build the configuration.

**Returns**: Queue options

### Static Presets

- `QueueConfigurationBuilder.compute(): QueueOptions`
- `QueueConfigurationBuilder.notification(): QueueOptions`
- `QueueConfigurationBuilder.batch(): QueueOptions`
- `QueueConfigurationBuilder.event(): QueueOptions`
- `QueueConfigurationBuilder.maintenance(): QueueOptions`
- `QueueConfigurationBuilder.file(): QueueOptions`
- `QueueConfigurationBuilder.document(): QueueOptions`
- `QueueConfigurationBuilder.cache(): QueueOptions`

## ServiceHealthChecker

### `register(config: ServiceHealthConfig): void`

Register a health check.

**Parameters**:
- `config`: Health check configuration

**Example**:
```typescript
serviceHealthChecker.register({
  serviceName: ServiceNames.MY_SERVICE,
  check: async () => ({ status: HealthStatus.HEALTHY, timestamp: Date.now() }),
  interval: 30000,
});
```

### `runCheck(serviceName: string): Promise<HealthCheckResult>`

Run a health check.

**Parameters**:
- `serviceName`: Service name

**Returns**: Health check result

### `getStatus(serviceName: string): HealthCheckResult | undefined`

Get health status.

**Parameters**:
- `serviceName`: Service name

**Returns**: Health status or undefined

### `isHealthy(serviceName: string): boolean`

Check if service is healthy.

**Parameters**:
- `serviceName`: Service name

**Returns**: True if healthy

### `getSystemHealth(): { overall: HealthStatus; services: Record<string, HealthStatus> }`

Get overall system health.

**Returns**: System health status

## Types

### `Job<T>`

Job interface.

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

Job execution context.

```typescript
interface JobExecutionContext<T> {
  readonly job: Job<T>;
  readonly startTime: number;
  readonly jobName: string;
  result?: any;
}
```

### `ServiceRegistration<T>`

Service registration.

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

### `ValidatorConfig<T>`

Validation configuration.

```typescript
interface ValidatorConfig<T> {
  required?: (keyof T)[];
  rules?: ValidationRule<T>[];
  throwOnError?: boolean;
}
```

