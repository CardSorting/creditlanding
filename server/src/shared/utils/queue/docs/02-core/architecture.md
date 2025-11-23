# Architecture Overview

> **System design, patterns, and component relationships**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Core Components](#core-components)
- [Architecture Patterns](#architecture-patterns)
- [Data Flow](#data-flow)
- [Component Relationships](#component-relationships)
- [Design Principles](#design-principles)
- [Scalability](#scalability)
- [Security](#security)
- [Observability](#observability)
- [Related Documentation](#related-documentation)

---

## Overview

The queue system is built on a modern, type-safe architecture following industry best practices. It provides asynchronous job processing with comprehensive error handling, validation, and observability.

### Key Characteristics

| Aspect | Description |
|--------|-------------|
| **Type Safety** | Full TypeScript support throughout |
| **Declarative** | Configuration-driven approach |
| **Scalable** | Horizontal and vertical scaling support |
| **Observable** | Comprehensive logging and metrics |
| **Resilient** | Error handling, retries, circuit breakers |

---

## Core Components

### 1. Queue Manager
**Location**: `core/QueueManager.ts`  
**Purpose**: Central queue lifecycle management

**Responsibilities**:
- Queue creation and retrieval
- Lifecycle management
- Graceful shutdown
- Queue isolation

**Usage**:
```typescript
import { QueueManager } from './shared/utils/queue';

// Get or create a queue
const queue = QueueManager.getQueue('my-queue', options);

// Add a job
await queue.add('job-id', { data: 'value' });

// Stop all queues
await QueueManager.stopAll();
```

**Related**: [Configuration](../02-core/configuration.md)

---

### 2. In-Memory Queue
**Location**: `core/InMemoryQueue.ts`  
**Purpose**: Core queue implementation

**Features**:
- ✅ Asynchronous job processing
- ✅ Retry logic with exponential backoff
- ✅ Concurrency control
- ✅ Rate limiting
- ✅ Circuit breaker pattern
- ✅ Job deduplication
- ✅ Dead letter queue
- ✅ Metrics collection

**Related**: [Configuration](../02-core/configuration.md), [Performance](../05-advanced/performance.md)

---

### 3. Service Locator
**Location**: `jobs/services/ServiceLocator.ts`  
**Purpose**: Dependency injection container

**Features**:
- ✅ Type-safe service access
- ✅ Service validation
- ✅ Service discovery
- ✅ Centralized service management

**Usage**:
```typescript
import { ServiceLocator, ServiceNames } from './services';

// Register service
ServiceLocator.register(ServiceNames.MY_SERVICE, myService);

// Get service (type-safe)
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

**Related**: [Service Registration](../02-core/service-registration.md)

---

### 4. Service Factory
**Location**: `jobs/services/ServiceFactory.ts`  
**Purpose**: Service creation and lifecycle management

**Features**:
- ✅ Automatic dependency resolution
- ✅ Topological sorting
- ✅ Circular dependency detection
- ✅ Lifecycle management
- ✅ Lazy loading support

**Usage**:
```typescript
import { ServiceFactory } from './services';

// Register services
ServiceFactory.registerAll(ServiceRegistrations);

// Initialize all (resolves dependencies automatically)
await ServiceFactory.initializeAll();

// Get service (creates if needed)
const service = await ServiceFactory.get<MyService>(ServiceNames.MY_SERVICE);
```

**Related**: [Service Registration](../02-core/service-registration.md)

---

### 5. Job Processors
**Location**: `jobs/*Job.ts`  
**Purpose**: Business logic execution

**Pattern**: Extend `BaseJobProcessor` and implement:
- `executeJob()` - Business logic
- `getJobName()` - Processor name
- Optional: validation, metadata, retry logic

**Example**:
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

**Related**: [Job Processors](../02-core/job-processors.md), [Creating a Processor](../03-guides/creating-job-processor.md)

---

## Architecture Patterns

### 1. Service Locator Pattern
**Purpose**: Centralized dependency injection

**Benefits**:
- ✅ Type-safe service access
- ✅ Easy testing (mock services)
- ✅ Centralized service management
- ✅ No framework dependencies

**Implementation**: [Service Locator](../02-core/service-registration.md#service-locator)

---

### 2. Factory Pattern
**Purpose**: Service creation with dependency resolution

**Benefits**:
- ✅ Automatic dependency ordering
- ✅ Circular dependency detection
- ✅ Lifecycle management
- ✅ Lazy loading support

**Implementation**: [Service Factory](../02-core/service-registration.md#service-factory)

---

### 3. Template Method Pattern
**Purpose**: Consistent job execution

**Benefits**:
- ✅ Consistent error handling
- ✅ Unified logging
- ✅ Standardized timing
- ✅ DRY principle

**Implementation**: [BaseJobProcessor](../02-core/job-processors.md#basejobprocessor)

---

### 4. Builder Pattern
**Purpose**: Type-safe configuration

**Benefits**:
- ✅ Type-safe configuration
- ✅ Reusable presets
- ✅ Composable configs
- ✅ Better readability

**Implementation**: [Configuration Builder](../02-core/configuration.md#queueconfigurationbuilder)

---

### 5. Registry Pattern
**Purpose**: Single source of truth

**Benefits**:
- ✅ Declarative configuration
- ✅ Zero boilerplate
- ✅ Easy maintenance
- ✅ Type safety

**Implementation**: [Service Module Registry](../02-core/service-registration.md#service-module-registry)

---

## Data Flow

### Job Processing Flow

```
┌─────────────┐
│  Job Added  │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│ Queue Validation │
└──────┬───────────┘
       │
       ▼
┌──────────────────────┐
│ Processor Selection  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Data Validation      │ (if configured)
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Middleware Chain     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Job Execution        │ (executeJob)
└──────┬───────────────┘
       │
       ├─── Success ───► Result Storage ──► Metrics Update
       │
       └─── Error ────► Error Handler ───► Retry/Dead Letter
```

### Service Initialization Flow

```
┌─────────────────────────┐
│ ServiceModuleRegistry    │ (declarative configs)
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ buildAllServiceReg...() │ (generates registrations)
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ ServiceFactory.register │ (registers services)
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Topological Sort        │ (dependency resolution)
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Service Creation        │ (factory functions)
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ ServiceLocator Register │ (available for use)
└─────────────────────────┘
```

---

## Component Relationships

```
QueueManager (Singleton)
│
├── InMemoryQueue (multiple instances)
│   │
│   ├── JobProcessor (BaseJobProcessor)
│   │   ├── ServiceLocator (service access)
│   │   ├── ErrorHandler (error classification)
│   │   └── JobValidator (data validation)
│   │
│   ├── Middleware Chain
│   │   ├── LoggingMiddleware
│   │   ├── TimingMiddleware
│   │   └── RetryTrackingMiddleware
│   │
│   └── Queue Features
│       ├── RetryManager
│       ├── RateLimiter
│       ├── CircuitBreaker
│       └── Deduplication
│
└── ServiceFactory
    │
    ├── ServiceModuleRegistry (declarative configs)
    │
    ├── ServiceLocator (service access)
    │
    └── ServiceHealthChecker (monitoring)
```

---

## Design Principles

### 1. Single Responsibility
Each component has one clear purpose:

| Component | Responsibility |
|-----------|----------------|
| QueueManager | Queue lifecycle |
| ServiceFactory | Service creation |
| BaseJobProcessor | Job execution template |
| ErrorHandler | Error classification |
| JobValidator | Data validation |

---

### 2. Open/Closed Principle
Extensible without modification:

- ✅ Add new processors by extending `BaseJobProcessor`
- ✅ Add new services via `ServiceModuleRegistry`
- ✅ Add new middleware via middleware chain
- ✅ Add new configurations via presets

---

### 3. Dependency Inversion
Depend on abstractions:

- ✅ Services accessed via `ServiceLocator` (abstraction)
- ✅ Processors extend `BaseJobProcessor` (abstraction)
- ✅ Configurations use interfaces (abstraction)

---

### 4. DRY (Don't Repeat Yourself)
Zero duplication:

- ✅ Auto-generated service registrations
- ✅ Shared error handling
- ✅ Common validation rules
- ✅ Reusable configurations

---

### 5. Type Safety
Full TypeScript support:

- ✅ Generic types throughout
- ✅ Compile-time validation
- ✅ Runtime type checking
- ✅ Interface contracts

---

## Scalability

### Horizontal Scaling
- ✅ Stateless design allows multiple instances
- ✅ Queue isolation prevents conflicts
- ✅ No shared state between queues

### Vertical Scaling
- ✅ Configurable concurrency per queue
- ✅ Rate limiting prevents overload
- ✅ Circuit breaker protects resources

### Performance
- ✅ Lazy service loading
- ✅ Efficient dependency resolution
- ✅ Minimal overhead
- ✅ Optimized data structures

**Learn More**: [Performance Guide](../05-advanced/performance.md)

---

## Security

### Input Validation
- ✅ Job data validation before processing
- ✅ Type checking at runtime
- ✅ Required field validation

### Error Handling
- ✅ No sensitive data in error messages
- ✅ Proper error classification
- ✅ Secure logging

### Service Isolation
- ✅ Services isolated by queue
- ✅ No cross-queue access
- ✅ Dependency validation

---

## Observability

### Logging
- ✅ Structured logging throughout
- ✅ Job execution tracking
- ✅ Error context preservation

### Metrics
- ✅ Job processing metrics
- ✅ Queue health metrics
- ✅ Service health checks

### Health Checks
- ✅ Automatic service monitoring
- ✅ Periodic health validation
- ✅ System health aggregation

**Learn More**: [Health Checks](../02-core/health-checks.md), [Monitoring](../06-operations/monitoring.md)

---

## Related Documentation

### Core Concepts
- **[Service Registration](../02-core/service-registration.md)** - Service system
- **[Job Processors](../02-core/job-processors.md)** - Processor patterns
- **[Error Handling](../02-core/error-handling.md)** - Error management
- **[Validation](../02-core/validation.md)** - Data validation
- **[Configuration](../02-core/configuration.md)** - Queue configuration

### Guides
- **[Creating a Job Processor](../03-guides/creating-job-processor.md)** - Step-by-step
- **[Adding a Service](../03-guides/adding-service.md)** - Service registration

### Advanced
- **[Advanced Patterns](../05-advanced/patterns.md)** - Advanced techniques
- **[Performance](../05-advanced/performance.md)** - Optimization

---

**Next Steps**: [Service Registration](../02-core/service-registration.md) | [Job Processors](../02-core/job-processors.md)

