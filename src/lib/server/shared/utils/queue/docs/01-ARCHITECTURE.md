# Architecture Overview

## System Design

The queue system is built on a modern, type-safe architecture following industry best practices. It provides asynchronous job processing with comprehensive error handling, validation, and observability.

## Core Components

### 1. Queue Manager
**Location**: `core/QueueManager.ts`

Central singleton that manages all queues in the system. Provides:
- Queue creation and retrieval
- Lifecycle management
- Graceful shutdown
- Queue isolation

```typescript
import { QueueManager } from './shared/utils/queue';

// Get or create a queue
const queue = QueueManager.getQueue('my-queue', options);

// Add a job
await queue.add('job-id', { data: 'value' });

// Stop all queues
await QueueManager.stopAll();
```

### 2. In-Memory Queue
**Location**: `core/InMemoryQueue.ts`

The core queue implementation providing:
- Asynchronous job processing
- Retry logic with exponential backoff
- Concurrency control
- Rate limiting
- Circuit breaker pattern
- Job deduplication
- Dead letter queue
- Metrics collection

### 3. Service Locator
**Location**: `jobs/services/ServiceLocator.ts`

Enhanced dependency injection container:
- Type-safe service access
- Service validation
- Service discovery
- Centralized service management

```typescript
import { ServiceLocator, ServiceNames } from './services';

// Register service
ServiceLocator.register(ServiceNames.MY_SERVICE, myService);

// Get service (type-safe)
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

### 4. Service Factory
**Location**: `jobs/services/ServiceFactory.ts`

Manages service creation with:
- Automatic dependency resolution
- Topological sorting
- Circular dependency detection
- Lifecycle management
- Lazy loading support

```typescript
import { ServiceFactory } from './services';

// Register services
ServiceFactory.registerAll(ServiceRegistrations);

// Initialize all (resolves dependencies automatically)
await ServiceFactory.initializeAll();

// Get service (creates if needed)
const service = await ServiceFactory.get<MyService>(ServiceNames.MY_SERVICE);
```

### 5. Job Processors
**Location**: `jobs/*Job.ts`

Job processors extend `BaseJobProcessor` and implement:
- `executeJob()` - Business logic
- `getJobName()` - Processor name
- Optional validation, metadata, and retry logic

```typescript
export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getJobName(): string {
    return 'My Job';
  }

  protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
    // Business logic here
  }
}
```

## Architecture Patterns

### 1. Service Locator Pattern
Provides centralized dependency injection without framework overhead.

**Benefits**:
- Type-safe service access
- Easy testing (mock services)
- Centralized service management
- No framework dependencies

### 2. Factory Pattern
Service Factory creates and wires services with automatic dependency resolution.

**Benefits**:
- Automatic dependency ordering
- Circular dependency detection
- Lifecycle management
- Lazy loading support

### 3. Template Method Pattern
BaseJobProcessor provides template for consistent job execution.

**Benefits**:
- Consistent error handling
- Unified logging
- Standardized timing
- DRY principle

### 4. Builder Pattern
QueueConfigurationBuilder provides fluent API for configuration.

**Benefits**:
- Type-safe configuration
- Reusable presets
- Composable configs
- Better readability

### 5. Registry Pattern
ServiceModuleRegistry provides single source of truth for services.

**Benefits**:
- Declarative configuration
- Zero boilerplate
- Easy maintenance
- Type safety

## Data Flow

### Job Processing Flow

```
1. Job Added
   ↓
2. Queue Validation
   ↓
3. Job Processor Selection
   ↓
4. Job Data Validation (if configured)
   ↓
5. Middleware Execution
   ↓
6. Job Execution (executeJob)
   ↓
7. Error Handling (if error)
   ↓
8. Result Storage
   ↓
9. Event Emission
   ↓
10. Metrics Update
```

### Service Initialization Flow

```
1. ServiceModuleRegistry (declarative configs)
   ↓
2. buildAllServiceRegistrations() (generates registrations)
   ↓
3. ServiceFactory.registerAll() (registers services)
   ↓
4. ServiceFactory.initializeAll() (topological sort)
   ↓
5. Dependency Resolution (automatic)
   ↓
6. Service Creation (factory functions)
   ↓
7. ServiceLocator Registration (available for use)
```

## Component Relationships

```
QueueManager
    ├── InMemoryQueue (multiple instances)
    │       ├── JobProcessor (BaseJobProcessor)
    │       ├── Middleware Chain
    │       └── ErrorHandler
    │
    └── ServiceFactory
            ├── ServiceModuleRegistry
            ├── ServiceLocator
            └── Service Health Checks
```

## Design Principles

### 1. Single Responsibility
Each component has one clear purpose:
- QueueManager: Queue lifecycle
- ServiceFactory: Service creation
- BaseJobProcessor: Job execution template
- ErrorHandler: Error classification

### 2. Open/Closed Principle
Extensible without modification:
- Add new processors by extending BaseJobProcessor
- Add new services via ServiceModuleRegistry
- Add new middleware via middleware chain

### 3. Dependency Inversion
Depend on abstractions:
- Services accessed via ServiceLocator
- Processors extend BaseJobProcessor
- Configurations use interfaces

### 4. DRY (Don't Repeat Yourself)
Zero duplication:
- Auto-generated service registrations
- Shared error handling
- Common validation rules
- Reusable configurations

### 5. Type Safety
Full TypeScript support:
- Generic types throughout
- Compile-time validation
- Runtime type checking
- Interface contracts

## Scalability Considerations

### Horizontal Scaling
- Stateless design allows multiple instances
- Queue isolation prevents conflicts
- No shared state between queues

### Vertical Scaling
- Configurable concurrency per queue
- Rate limiting prevents overload
- Circuit breaker protects resources

### Performance
- Lazy service loading
- Efficient dependency resolution
- Minimal overhead
- Optimized data structures

## Security Considerations

### Input Validation
- Job data validation before processing
- Type checking at runtime
- Required field validation

### Error Handling
- No sensitive data in error messages
- Proper error classification
- Secure logging

### Service Isolation
- Services isolated by queue
- No cross-queue access
- Dependency validation

## Observability

### Logging
- Structured logging throughout
- Job execution tracking
- Error context preservation

### Metrics
- Job processing metrics
- Queue health metrics
- Service health checks

### Health Checks
- Automatic service monitoring
- Periodic health validation
- System health aggregation

## Future Enhancements

1. **Distributed Queues** - Redis-based queue for multi-instance
2. **Job Scheduling** - Cron-like job scheduling
3. **Job Priorities** - Priority-based processing
4. **Job Batching** - Batch job processing
5. **Web UI** - Queue monitoring dashboard

