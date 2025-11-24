# Adding a Service

> **Step-by-step guide to registering a new service**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Step-by-Step Guide](#step-by-step-guide)
- [Service Types](#service-types)
- [Common Patterns](#common-patterns)
- [Verification](#verification)
- [Troubleshooting](#troubleshooting)
- [Related Documentation](#related-documentation)

---

## Overview

Adding a new service to the system is simple and declarative. This guide walks you through the process.

### What You'll Learn

- ✅ How to register a standard service
- ✅ How to handle dependencies
- ✅ How to create custom factories
- ✅ How to verify registration

### Time Required

- **Standard service**: 2 minutes
- **With dependencies**: 3 minutes
- **Custom factory**: 5 minutes

---

## Quick Start

### Standard Service (2 minutes)

**1. Add to ServiceModuleRegistry** (`jobs/services/ServiceRegistrationBuilder.ts`):

```typescript
[ServiceNames.MY_NEW_SERVICE]: {
  modulePath: '../../../../domains/my-domain/services/myService',
  exportName: 'MyService',
  category: 'my-domain',
  description: 'My new service',
},
```

**That's it!** The service is now registered and available.

---

## Step-by-Step Guide

### Step 1: Add Service Name

Add service name to `ServiceNames` constant (`jobs/services/ServiceLocator.ts`):

```typescript
export const ServiceNames = {
  // ... existing services
  
  // My Domain
  MY_NEW_SERVICE: 'my-domain.myService',
} as const;
```

**Naming Convention**:
- ✅ Use dot notation: `category.service`
- ✅ Use `UPPER_SNAKE_CASE` for constants
- ✅ Group by domain/category

---

### Step 2: Add Service Configuration

Add service configuration to `ServiceModuleRegistry` (`jobs/services/ServiceRegistrationBuilder.ts`):

```typescript
export const ServiceModuleRegistry: Record<string, ServiceModuleConfig> = {
  // ... existing services
  
  // My Domain Services
  [ServiceNames.MY_NEW_SERVICE]: {
    modulePath: '../../../../domains/my-domain/services/myService',
    exportName: 'MyService',
    category: 'my-domain',
    description: 'My new service description',
  },
};
```

**Required Fields**:
- `category`: Service category
- `description`: Human-readable description

**Optional Fields**:
- `modulePath`: Path to module (required if no `customFactory`)
- `exportName`: Named export (defaults to default export)
- `dependencies`: Array of service names
- `critical`: Whether critical (default: `true`)
- `lazy`: Whether to lazy load (default: `false`)

---

### Step 3: Verify Registration

The service is automatically registered during initialization. Verify it works:

```typescript
// In your code
import { ServiceLocator, ServiceNames } from './services';

// Service should be available
const service = ServiceLocator.get(ServiceNames.MY_NEW_SERVICE);
```

---

## Service Types

### Type 1: Standard Service

**Most common** - just module path and export name:

```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
},
```

---

### Type 2: Service with Dependencies

**When service depends on others**:

```typescript
[ServiceNames.DEPENDENT_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'DependentService',
  category: 'category',
  description: 'Description',
  dependencies: [ServiceNames.REQUIRED_SERVICE], // Auto-resolved
},
```

**Dependencies are automatically resolved** in the correct order.

---

### Type 3: Custom Factory

**For special cases** (like `DATABASE_POOL`):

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
- Complex creation logic

---

### Type 4: Lazy-Loaded Service

**For heavy services** loaded on demand:

```typescript
[ServiceNames.HEAVY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'HeavyService',
  category: 'category',
  description: 'Description',
  lazy: true, // Loaded on-demand
},
```

---

## Common Patterns

### Pattern 1: Standard Service

```typescript
[ServiceNames.ORDER_SERVICE]: {
  modulePath: '../../../../domains/orders/services/orderService',
  exportName: 'OrderService',
  category: 'orders',
  description: 'Order management service',
},
```

---

### Pattern 2: Service with Initialization

```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
  initialize: async (service) => {
    await service.initialize();
  },
}
```

---

### Pattern 3: Service with Cleanup

```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
  cleanup: async (service) => {
    await service.close();
  },
}
```

---

## Verification

### Check Service Registration

```typescript
// Check if registered
const isRegistered = ServiceLocator.has(ServiceNames.MY_SERVICE);

// Get service
const service = ServiceLocator.get(ServiceNames.MY_SERVICE);

// Validate required services
const validation = ServiceLocator.validateRequired([
  ServiceNames.MY_SERVICE,
]);
```

### Test Service Access

```typescript
// In job processor
const service = this.getService<MyServiceType>(ServiceNames.MY_SERVICE);
await service.doSomething();
```

---

## Troubleshooting

### Service Not Found

**Error**: `Service "service.name" is not registered`

**Checklist**:
- [ ] Service added to `ServiceModuleRegistry`
- [ ] Service name added to `ServiceNames`
- [ ] `ServiceFactory.initializeAll()` called
- [ ] Service name spelling correct

---

### Circular Dependency

**Error**: `Circular dependency detected`

**Solution**:
1. Review dependency chain
2. Break circular dependency
3. Consider service composition

---

### Module Not Found

**Error**: `Cannot find module`

**Checklist**:
- [ ] Module path correct (relative to ServiceRegistrationBuilder.ts)
- [ ] Export name matches module export
- [ ] Module file exists

---

## Related Documentation

### Core Concepts
- **[Service Registration](../02-core/service-registration.md)** - Detailed guide
- **[Architecture](../02-core/architecture.md)** - System design

### Guides
- **[Creating a Job Processor](./creating-job-processor.md)** - Using services
- **[Configuring Queues](./configuring-queues.md)** - Queue setup

### Reference
- **[API Reference](../04-reference/api-reference.md)** - ServiceFactory API
- **[Service Names](../04-reference/service-names.md)** - All service names

---

**Next Steps**: [Creating a Job Processor](./creating-job-processor.md) | [Service Registration](../02-core/service-registration.md)

