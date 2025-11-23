# Monitoring & Observability

> **Monitoring, logging, and health checks**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Health Checks](#health-checks)
- [Logging](#logging)
- [Metrics](#metrics)
- [Best Practices](#best-practices)
- [Related Documentation](#related-documentation)

---

## Overview

The queue system provides comprehensive monitoring and observability features.

---

## Health Checks

### System Health

```typescript
import { serviceHealthChecker } from '../health/ServiceHealthChecker';

const health = serviceHealthChecker.getSystemHealth();

console.log(health.overall); // HEALTHY, DEGRADED, or UNHEALTHY
console.log(health.services); // Map of all service statuses
```

**Learn More**: [Health Checks](../02-core/health-checks.md)

---

## Logging

### Structured Logging

All job processors automatically log:
- Job start (with metadata)
- Job success (with duration)
- Job failure (with error details)

---

## Metrics

### Queue Metrics

```typescript
const stats = queue.getStats();
// { pending: 10, processing: 5, completed: 100, failed: 2 }
```

---

## Related Documentation

- **[Health Checks](../02-core/health-checks.md)** - Service monitoring
- **[Troubleshooting](./troubleshooting.md)** - Debugging guide

---

**Next Steps**: [Health Checks](../02-core/health-checks.md) | [Troubleshooting](./troubleshooting.md)

