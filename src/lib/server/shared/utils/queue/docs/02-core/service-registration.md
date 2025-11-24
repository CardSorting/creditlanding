# Service Registration System

> **Declarative, type-safe service registration with zero boilerplate**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Service Module Registry](#service-module-registry)
- [Adding a Service](#adding-a-service)
- [Service Factory](#service-factory)
- [Service Locator](#service-locator)
- [Service Names](#service-names)
- [Initialization Flow](#initialization-flow)
- [Best Practices](#best-practices)
- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)
- [Related Documentation](#related-documentation)

---

## Overview

The service registration system provides a **declarative, type-safe** way to register and manage all application services. It eliminates 95% of boilerplate through automatic registration generation.

### Key Benefits

| Benefit | Description |
|---------|-------------|
| **95% Less Code** | Declarative config vs manual factories |
| **Single Source of Truth** | All services in one registry |
| **Automatic Dependencies** | Topological sorting resolves order |
| **Type-Safe** | Full TypeScript support |
| **Zero Boilerplate** | Auto-generated registrations |

### Architecture

```
ServiceModuleRegistry (declarative configs)
         ↓
ServiceRegistrationBuilder (generates registrations)
         ↓
ServiceFactory (creates and manages services)
         ↓
ServiceLocator (provides service access)
```

---

## Quick Start

### Add a Standard Service

**1. Add to ServiceModuleRegistry** (`jobs/services/ServiceRegistrationBuilder.ts`):

```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../domains/my-domain/services/myService',
  exportName: 'MyService',
  category: 'my-domain',
  description: 'My service description',
},
```

**That's it!** The system automatically:
- ✅ Generates factory function
- ✅ Creates full registration
- ✅ Handles dynamic imports
- ✅ Registers with ServiceLocator

---

## Service Module Registry

### Location
`jobs/services/ServiceRegistrationBuilder.ts`

### Purpose
**Single source of truth** for all service configurations. Uses declarative configuration instead of imperative factory functions.

### Structure

```typescript
export const ServiceModuleRegistry: Record<string, ServiceModuleConfig> = {
  [ServiceNames.SERVICE_NAME]: {
    modulePath: 'path/to/module',        // Required (or customFactory)
    exportName: 'ExportName',            // Optional (defaults to default export)
    category: 'category',                 // Required
    description: 'Service description',   // Required
    dependencies: [ServiceNames.OTHER],  // Optional
    critical: true,                       // Optional (default: true)
    lazy: false,                         // Optional (default: false)
    customFactory: async () => { ... },  // Optional (overrides modulePath)
  },
};
```

### Configuration Fields

#### Required
- **`category`**: Service category (e.g., 'database', 'orders', 'ai')
- **`description`**: Human-readable description

#### Optional
- **`modulePath`**: Path to module (required if no `customFactory`)
- **`exportName`**: Named export to use (defaults to default export)
- **`dependencies`**: Array of service names (auto-resolved)
- **`critical`**: Whether service is critical (default: `true`)
- **`lazy`**: Whether to lazy load (default: `false`)
- **`customFactory`**: Custom factory function (overrides `modulePath`/`exportName`)

---

## Adding a Service

### Standard Service

**Most common case** - just add configuration:

```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_NEW_SERVICE]: {
  modulePath: '../../../../domains/my-domain/services/myService',
  exportName: 'MyService',
  category: 'my-domain',
  description: 'My new service',
},
```

**Automatic**:
1. Factory function generation
2. Full registration creation
3. Dynamic import handling
4. ServiceLocator registration

---

### Service with Dependencies

If your service depends on other services:

```typescript
[ServiceNames.DEPENDENT_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'DependentService',
  category: 'category',
  description: 'Service description',
  dependencies: [ServiceNames.REQUIRED_SERVICE], // Auto-resolved
},
```

**Dependencies are automatically resolved** in the correct order using topological sorting.

---

### Custom Factory

For special cases (like `DATABASE_POOL`):

```typescript
[ServiceNames.DATABASE_POOL]: {
  category: 'database',
  description: 'Database connection pool',
  dependencies: [ServiceNames.NEON_DATABASE],
  customFactory: async () => {
    const db = ServiceLocator.get<{ getPool: () => any }>(ServiceNames.NEON_DATABASE);
    return db.getPool();
  },
},
```

**Use when**:
- Service needs custom initialization
- Service is derived from another service
- Complex creation logic required

---

## Service Factory

### Purpose
Manages service creation, dependency resolution, and lifecycle.

### Key Features

#### Automatic Dependency Resolution
```typescript
// Dependencies automatically resolved in correct order
await ServiceFactory.initializeAll();
```

#### Circular Dependency Detection
```typescript
// Throws error if circular dependency detected
// Example: A depends on B, B depends on A
```

#### Lifecycle Management
```typescript
// Initialize all services
await ServiceFactory.initializeAll();

// Cleanup all services (reverse order)
await ServiceFactory.cleanup();
```

### API

#### Register Services
```typescript
// Register single service
ServiceFactory.register(registration);

// Register multiple services
ServiceFactory.registerAll(registrations);
```

#### Get Service
```typescript
// Get service (creates if needed, resolves dependencies)
const service = await ServiceFactory.get<MyService>(ServiceNames.MY_SERVICE);
```

#### Initialize All
```typescript
// Initialize all non-lazy services
await ServiceFactory.initializeAll();
```

---

## Service Locator

### Purpose
Provides **type-safe access** to registered services.

### API

#### Register Service
```typescript
ServiceLocator.register(ServiceNames.MY_SERVICE, myService);
```

#### Get Service
```typescript
// Type-safe get (throws if not found)
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);

// Optional get (returns undefined if not found)
const service = ServiceLocator.getOptional<MyServiceType>(ServiceNames.MY_SERVICE);
```

#### Validation
```typescript
// Check if service is registered
const exists = ServiceLocator.has(ServiceNames.MY_SERVICE);

// Validate required services
const validation = ServiceLocator.validateRequired([
  ServiceNames.SERVICE_1,
  ServiceNames.SERVICE_2,
]);
```

---

## Service Names

### Location
`jobs/services/ServiceLocator.ts`

### Structure
All service names defined in `ServiceNames` constant:

```typescript
export const ServiceNames = {
  // Database
  DATABASE_POOL: 'database.pool',
  NEON_DATABASE: 'database.neon',
  
  // Storage
  BACKBLAZE_SERVICE: 'storage.backblaze',
  
  // Orders
  ORDER_NOTIFICATION_SERVICE: 'orders.notification',
  // ... etc
} as const;
```

### Naming Convention
- ✅ Use dot notation: `category.service`
- ✅ Use `UPPER_SNAKE_CASE` for constants
- ✅ Group by domain/category

---

## Initialization Flow

### 1. Service Registration
```typescript
// Services registered from ServiceModuleRegistry
ServiceFactory.registerAll(ServiceRegistrations);
```

### 2. Service Initialization
```typescript
// Dependencies resolved, services created
await ServiceFactory.initializeAll();
```

### 3. Service Access
```typescript
// Services available via ServiceLocator
const service = ServiceLocator.get(ServiceNames.MY_SERVICE);
```

---

## Best Practices

### ✅ DO: Use Declarative Configuration

```typescript
// Good: Add to ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

### ❌ DON'T: Manual Factory Functions

```typescript
// Bad: Manual factory function
{
  name: ServiceNames.MY_SERVICE,
  factory: async () => {
    const { MyService } = await import('path/to/service');
    return MyService;
  },
}
```

### ✅ DO: Declare Dependencies

```typescript
// Good: Explicit dependencies
[ServiceNames.SERVICE]: {
  dependencies: [ServiceNames.REQUIRED_SERVICE],
  // ...
}
```

### ❌ DON'T: Implicit Dependencies

```typescript
// Bad: Don't rely on initialization order
```

### ✅ DO: Use Service Names Constant

```typescript
// Good: Use ServiceNames constant
ServiceLocator.get(ServiceNames.MY_SERVICE);
```

### ❌ DON'T: String Literals

```typescript
// Bad: String literals
ServiceLocator.get('my-service'); // Error-prone
```

---

## Common Patterns

### Service with Initialization
```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
  initialize: async (service) => {
    await service.initialize();
  },
}
```

### Lazy-Loaded Service
```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
  lazy: true, // Loaded on-demand
}
```

### Service with Cleanup
```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
  cleanup: async (service) => {
    await service.close();
  },
}
```

---

## Troubleshooting

### Service Not Found
**Error**: `Service "service.name" is not registered`

**Solutions**:
1. ✅ Check `ServiceModuleRegistry` for service
2. ✅ Verify `ServiceFactory.initializeAll()` called
3. ✅ Check service name spelling in `ServiceNames`

### Circular Dependency
**Error**: `Circular dependency detected involving service "service.name"`

**Solutions**:
1. ✅ Review dependency chain
2. ✅ Break circular dependency
3. ✅ Consider service composition

### Dependency Not Resolved
**Error**: `Service "dependency.name" is not registered`

**Solutions**:
1. ✅ Ensure dependency is registered
2. ✅ Check dependency name spelling
3. ✅ Verify dependency in `ServiceModuleRegistry`

---

## Related Documentation

### Guides
- **[Adding a Service](../03-guides/adding-service.md)** - Step-by-step guide
- **[Creating a Job Processor](../03-guides/creating-job-processor.md)** - Using services

### Core Concepts
- **[Architecture](../02-core/architecture.md)** - System design
- **[Job Processors](../02-core/job-processors.md)** - Using services in processors

### Reference
- **[API Reference](../04-reference/api-reference.md)** - Complete API
- **[Service Names](../04-reference/service-names.md)** - All service names

---

**Next Steps**: [Adding a Service](../03-guides/adding-service.md) | [Job Processors](../02-core/job-processors.md)
