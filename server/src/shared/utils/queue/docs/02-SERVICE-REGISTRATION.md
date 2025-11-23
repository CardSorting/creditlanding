# Service Registration System

## Overview

The service registration system provides a declarative, type-safe way to register and manage all application services. It eliminates boilerplate through automatic registration generation and provides a single source of truth for all service configurations.

## Architecture

### Components

1. **ServiceModuleRegistry** - Declarative service configurations
2. **ServiceRegistrationBuilder** - Converts configs to registrations
3. **ServiceFactory** - Manages service creation and lifecycle
4. **ServiceLocator** - Provides service access

## Service Module Registry

### Location
`jobs/services/ServiceRegistrationBuilder.ts`

### Purpose
Single source of truth for all service configurations. Uses declarative configuration instead of imperative factory functions.

### Structure

```typescript
export const ServiceModuleRegistry: Record<string, ServiceModuleConfig> = {
  [ServiceNames.SERVICE_NAME]: {
    modulePath: 'path/to/module',
    exportName: 'ExportName',
    category: 'category',
    description: 'Service description',
    dependencies: [ServiceNames.OTHER_SERVICE], // Optional
    critical: true, // Optional
    lazy: false, // Optional
    customFactory: async () => { ... }, // Optional
  },
};
```

### Configuration Options

#### Required Fields
- `category`: Service category (e.g., 'database', 'orders', 'ai')
- `description`: Human-readable description

#### Optional Fields
- `modulePath`: Path to module (required if no customFactory)
- `exportName`: Named export to use (defaults to default export)
- `dependencies`: Array of service names that must be initialized first
- `critical`: Whether service is critical (default: true)
- `lazy`: Whether to lazy load (default: false)
- `customFactory`: Custom factory function (overrides modulePath/exportName)

## Adding a New Service

### Standard Service

For most services, just add a configuration entry:

```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_NEW_SERVICE]: {
  modulePath: '../../../../domains/my-domain/services/myService',
  exportName: 'MyService',
  category: 'my-domain',
  description: 'My new service',
},
```

That's it! The system automatically:
1. Generates the factory function
2. Creates the full registration
3. Handles dynamic imports
4. Registers with ServiceLocator

### Service with Dependencies

If your service depends on other services:

```typescript
[ServiceNames.DEPENDENT_SERVICE]: {
  modulePath: '../../../../path/to/service',
  exportName: 'DependentService',
  category: 'category',
  description: 'Service description',
  dependencies: [ServiceNames.REQUIRED_SERVICE],
},
```

Dependencies are automatically resolved in the correct order using topological sorting.

### Custom Factory

For special cases (like DATABASE_POOL):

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

## Service Locator

### Purpose
Provides type-safe access to registered services.

### API

#### Register Service
```typescript
ServiceLocator.register(ServiceNames.MY_SERVICE, myService);
```

#### Get Service
```typescript
// Type-safe get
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

## Service Names

### Location
`jobs/services/ServiceLocator.ts`

### Structure
All service names are defined in the `ServiceNames` constant:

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
- Use dot notation: `category.service`
- Use UPPER_SNAKE_CASE for constants
- Group by domain/category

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

## Best Practices

### 1. Use Declarative Configuration
✅ **Good**: Add to ServiceModuleRegistry
```typescript
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

❌ **Bad**: Manual factory function
```typescript
{
  name: ServiceNames.MY_SERVICE,
  factory: async () => {
    const { MyService } = await import('path/to/service');
    return MyService;
  },
}
```

### 2. Declare Dependencies
✅ **Good**: Explicit dependencies
```typescript
[ServiceNames.SERVICE]: {
  dependencies: [ServiceNames.REQUIRED_SERVICE],
  // ...
}
```

❌ **Bad**: Implicit dependencies
```typescript
// Don't rely on initialization order
```

### 3. Use Service Names Constant
✅ **Good**: Use ServiceNames constant
```typescript
ServiceLocator.get(ServiceNames.MY_SERVICE);
```

❌ **Bad**: String literals
```typescript
ServiceLocator.get('my-service'); // Error-prone
```

### 4. Type Safety
✅ **Good**: Type annotations
```typescript
const service = ServiceLocator.get<MyServiceType>(ServiceNames.MY_SERVICE);
```

❌ **Bad**: No types
```typescript
const service = ServiceLocator.get(ServiceNames.MY_SERVICE); // any type
```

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

## Troubleshooting

### Service Not Found
**Error**: `Service "service.name" is not registered`

**Solution**: 
1. Check ServiceNames constant
2. Verify service is in ServiceModuleRegistry
3. Ensure ServiceFactory.initializeAll() was called

### Circular Dependency
**Error**: `Circular dependency detected involving service "service.name"`

**Solution**: 
1. Review dependency chain
2. Break circular dependency
3. Consider service composition

### Dependency Not Resolved
**Error**: `Service "dependency.name" is not registered`

**Solution**:
1. Ensure dependency is registered before dependent service
2. Check dependency name spelling
3. Verify dependency is in ServiceModuleRegistry

## Migration from Old Pattern

### Before (Manual Registration)
```typescript
const { MyService } = await import('path/to/service');
ServiceLocator.register(ServiceNames.MY_SERVICE, MyService);
```

### After (Declarative)
```typescript
// In ServiceModuleRegistry
[ServiceNames.MY_SERVICE]: {
  modulePath: 'path/to/service',
  exportName: 'MyService',
  category: 'category',
  description: 'Description',
}
```

## Performance

- **Registration**: O(1) per service
- **Initialization**: O(V + E) where V = services, E = dependencies
- **Service Access**: O(1) lookup
- **Dependency Resolution**: Topological sort, O(V + E)

## Testing

### Mock Services
```typescript
// In tests
const mockService = { method: jest.fn() };
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
```

### Test Service Registration
```typescript
// Verify service is registered
expect(ServiceLocator.has(ServiceNames.MY_SERVICE)).toBe(true);
```

