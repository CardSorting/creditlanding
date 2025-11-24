# Health Check System

## Overview

The health check system provides automatic monitoring and status reporting for all registered services. It enables proactive issue detection and system observability.

## ServiceHealthChecker

### Location
`jobs/health/ServiceHealthChecker.ts`

### Purpose
- Periodic health monitoring
- Status reporting
- System health aggregation
- Automatic checks
- Timeout protection

## Health Status

### Status Levels

#### HEALTHY
Service is operating normally.

```typescript
{
  status: HealthStatus.HEALTHY,
  timestamp: Date.now(),
}
```

#### DEGRADED
Service is operating but with reduced functionality.

```typescript
{
  status: HealthStatus.DEGRADED,
  message: 'Response time increased',
  timestamp: Date.now(),
}
```

#### UNHEALTHY
Service is not operating correctly.

```typescript
{
  status: HealthStatus.UNHEALTHY,
  message: 'Connection failed',
  timestamp: Date.now(),
}
```

#### UNKNOWN
Service status cannot be determined.

```typescript
{
  status: HealthStatus.UNKNOWN,
  message: 'No health check registered',
  timestamp: Date.now(),
}
```

## Registering Health Checks

### Basic Registration

```typescript
import { serviceHealthChecker } from '../health/ServiceHealthChecker';
import { ServiceNames } from '../services/ServiceLocator';

serviceHealthChecker.register({
  serviceName: ServiceNames.DATABASE_POOL,
  check: async () => {
    const pool = ServiceLocator.get(ServiceNames.DATABASE_POOL);
    await pool.query('SELECT 1');
    return {
      status: HealthStatus.HEALTHY,
      timestamp: Date.now(),
    };
  },
  interval: 30000, // Check every 30 seconds
  timeout: 5000, // 5 second timeout
});
```

### With Periodic Checks

```typescript
serviceHealthChecker.register({
  serviceName: ServiceNames.MY_SERVICE,
  check: async () => {
    // Health check logic
    const isHealthy = await myService.healthCheck();
    return {
      status: isHealthy ? HealthStatus.HEALTHY : HealthStatus.UNHEALTHY,
      timestamp: Date.now(),
    };
  },
  interval: 60000, // Check every minute
  timeout: 10000, // 10 second timeout
  runOnInit: true, // Run check immediately
});
```

### Default Health Checks

Pre-configured health checks for common services:

```typescript
import { DefaultHealthChecks } from '../health/ServiceHealthChecker';

// Register all default checks
for (const healthCheck of DefaultHealthChecks) {
  serviceHealthChecker.register(healthCheck);
}
```

## Health Check Configuration

### Interface
```typescript
interface ServiceHealthConfig {
  serviceName: string;
  check: HealthCheckFunction;
  interval?: number; // Check interval in milliseconds
  timeout?: number; // Timeout for health check
  runOnInit?: boolean; // Run check on initialization
}
```

### Health Check Function
```typescript
type HealthCheckFunction = () => Promise<HealthCheckResult> | HealthCheckResult;
```

## Using Health Checks

### Get Service Status

```typescript
const status = serviceHealthChecker.getStatus(ServiceNames.DATABASE_POOL);

if (status?.status === HealthStatus.HEALTHY) {
  // Service is healthy
}
```

### Check if Healthy

```typescript
const isHealthy = serviceHealthChecker.isHealthy(ServiceNames.DATABASE_POOL);

if (isHealthy) {
  // Proceed with operation
}
```

### Get All Statuses

```typescript
const allStatuses = serviceHealthChecker.getAllStatuses();

for (const [serviceName, status] of allStatuses) {
  console.log(`${serviceName}: ${status.status}`);
}
```

### Get System Health

```typescript
const systemHealth = serviceHealthChecker.getSystemHealth();

console.log(systemHealth.overall); // HEALTHY, DEGRADED, or UNHEALTHY
console.log(systemHealth.services); // Map of all service statuses
```

## Health Check Examples

### Database Health Check

```typescript
serviceHealthChecker.register({
  serviceName: ServiceNames.DATABASE_POOL,
  check: async () => {
    try {
      const pool = ServiceLocator.get<any>(ServiceNames.DATABASE_POOL);
      await pool.query('SELECT 1');
      return {
        status: HealthStatus.HEALTHY,
        timestamp: Date.now(),
      };
    } catch (error) {
      return {
        status: HealthStatus.UNHEALTHY,
        message: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      };
    }
  },
  interval: 30000,
  timeout: 5000,
});
```

### External Service Health Check

```typescript
serviceHealthChecker.register({
  serviceName: ServiceNames.EXTERNAL_API,
  check: async () => {
    try {
      const response = await fetch('https://api.example.com/health');
      const isHealthy = response.ok;
      
      return {
        status: isHealthy ? HealthStatus.HEALTHY : HealthStatus.DEGRADED,
        message: isHealthy ? undefined : `HTTP ${response.status}`,
        timestamp: Date.now(),
        details: {
          responseTime: Date.now() - startTime,
        },
      };
    } catch (error) {
      return {
        status: HealthStatus.UNHEALTHY,
        message: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      };
    }
  },
  interval: 60000,
  timeout: 10000,
});
```

### Cache Health Check

```typescript
serviceHealthChecker.register({
  serviceName: ServiceNames.ADVANCED_CACHE,
  check: async () => {
    try {
      const cache = ServiceLocator.get<any>(ServiceNames.ADVANCED_CACHE);
      
      // Test cache operations
      await cache.set('health-check', 'ok', 1000);
      const value = await cache.get('health-check');
      
      if (value === 'ok') {
        return {
          status: HealthStatus.HEALTHY,
          timestamp: Date.now(),
        };
      } else {
        return {
          status: HealthStatus.DEGRADED,
          message: 'Cache read/write mismatch',
          timestamp: Date.now(),
        };
      }
    } catch (error) {
      return {
        status: HealthStatus.UNHEALTHY,
        message: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      };
    }
  },
  interval: 30000,
  timeout: 5000,
});
```

## Best Practices

### 1. Use Appropriate Intervals
✅ **Good**: Reasonable intervals
```typescript
interval: 30000, // 30 seconds for critical services
interval: 60000, // 1 minute for less critical services
```

❌ **Bad**: Too frequent or too infrequent
```typescript
interval: 1000, // Too frequent - resource waste
interval: 3600000, // Too infrequent - slow detection
```

### 2. Set Timeouts
✅ **Good**: Reasonable timeouts
```typescript
timeout: 5000, // 5 seconds
```

❌ **Bad**: No timeout or too long
```typescript
// No timeout - can hang forever
timeout: 60000, // Too long - slow failure detection
```

### 3. Return Detailed Status
✅ **Good**: Detailed status
```typescript
return {
  status: HealthStatus.HEALTHY,
  timestamp: Date.now(),
  details: {
    responseTime: 50,
    connections: 10,
  },
};
```

❌ **Bad**: Minimal status
```typescript
return { status: HealthStatus.HEALTHY }; // No context
```

### 4. Handle Errors Gracefully
✅ **Good**: Error handling
```typescript
try {
  // Health check logic
  return { status: HealthStatus.HEALTHY, timestamp: Date.now() };
} catch (error) {
  return {
    status: HealthStatus.UNHEALTHY,
    message: error instanceof Error ? error.message : String(error),
    timestamp: Date.now(),
  };
}
```

❌ **Bad**: Let errors propagate
```typescript
// Errors will cause health check to fail ungracefully
await service.check();
return { status: HealthStatus.HEALTHY };
```

## Integration

### Automatic Registration

Health checks are automatically registered during initialization:

```typescript
// In initializeJobProcessors.ts
for (const healthCheck of DefaultHealthChecks) {
  serviceHealthChecker.register(healthCheck);
}
```

### Health Endpoint

Use system health for monitoring endpoints:

```typescript
app.get('/health', (req, res) => {
  const systemHealth = serviceHealthChecker.getSystemHealth();
  
  res.status(
    systemHealth.overall === HealthStatus.HEALTHY ? 200 : 503
  ).json(systemHealth);
});
```

## Monitoring

### Periodic Monitoring

Health checks run automatically at configured intervals:

```typescript
// Registered with interval
serviceHealthChecker.register({
  serviceName: ServiceNames.MY_SERVICE,
  check: healthCheckFunction,
  interval: 30000, // Runs every 30 seconds
});
```

### Manual Checks

Run health checks manually:

```typescript
const status = await serviceHealthChecker.runCheck(ServiceNames.MY_SERVICE);
```

## Troubleshooting

### Health Check Not Running
**Problem**: Health check not executing

**Solution**:
1. Verify `interval` is set
2. Check `runOnInit` if immediate check needed
3. Ensure service is registered

### Health Check Timing Out
**Problem**: Health checks timing out

**Solution**:
1. Increase `timeout` value
2. Optimize health check logic
3. Check service performance

### False Positives
**Problem**: Service marked unhealthy but working

**Solution**:
1. Review health check logic
2. Add retry logic in health check
3. Check for transient issues

## Performance

### Overhead
- **Per Check**: Minimal (depends on check logic)
- **Interval**: Configurable per service
- **Storage**: O(n) where n = number of services

### Optimization
- Use appropriate intervals
- Keep checks lightweight
- Cache results if needed
- Batch checks when possible

