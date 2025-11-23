# Configuring Queues

> **Guide to configuring queue behavior**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Using Presets](#using-presets)
- [Custom Configuration](#custom-configuration)
- [Configuration Options](#configuration-options)
- [Preset Reference](#preset-reference)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)
- [Related Documentation](#related-documentation)

---

## Overview

Queue configuration defines how queues behave: concurrency, retries, timeouts, rate limits, etc.

### Configuration Methods

| Method | Use Case | Complexity |
|--------|----------|------------|
| **Presets** | Standard use cases | ⭐ Simple |
| **Builder API** | Custom needs | ⭐⭐ Moderate |
| **Direct Options** | Advanced cases | ⭐⭐⭐ Complex |

---

## Quick Start

### Use a Preset (Recommended)

In `JobProcessorRegistrations.ts`:

```typescript
{
  name: 'My Job',
  queueName: 'my-job',
  processorClass: MyJobProcessor,
  config: 'batch',  // ← Just use preset name
  middleware: 'default',
}
```

**Available Presets**:
- `'compute'` - CPU-intensive jobs
- `'notification'` - High-throughput jobs
- `'batch'` - Batch processing
- `'event'` - Event-driven jobs
- `'maintenance'` - Maintenance tasks
- `'file'` - File operations
- `'document'` - Document generation
- `'cache'` - Cache operations

---

## Using Presets

### When to Use Presets

✅ **Use presets when**:
- Your use case matches a preset
- You want proven configurations
- You want minimal configuration

### Preset Selection Guide

| Job Type | Preset | Why |
|----------|--------|-----|
| Image generation | `compute` | CPU-intensive, low concurrency |
| Email notifications | `notification` | High-throughput, low latency |
| Analytics reports | `batch` | Batch processing, moderate concurrency |
| Event handlers | `event` | Event-driven, high throughput |
| Cleanup tasks | `maintenance` | Low priority, no retries |
| File uploads | `file` | I/O-intensive, moderate concurrency |
| PDF generation | `document` | Moderate processing time |
| Cache operations | `cache` | High throughput, low latency |

---

## Custom Configuration

### Using Builder API

```typescript
import { QueueConfigurationBuilder } from '../registry/QueueConfigurationBuilder';

const config = new QueueConfigurationBuilder()
  .concurrency(5)
  .maxAttempts(3)
  .timeout(60000)
  .rateLimit(100, 60000)
  .deadLetterQueue(true)
  .metrics(true)
  .circuitBreaker(5, 30000)
  .deduplication(true, 3600000)
  .maxQueueSize(1000)
  .build();
```

### Extending Presets

```typescript
// Start with preset, customize
const config = new QueueConfigurationBuilder()
  .concurrency(QueueConfigurationBuilder.compute().concurrency || 3)
  .maxAttempts(5) // Override
  .timeout(120000) // Override
  .build();
```

---

## Configuration Options

### Concurrency
Number of jobs processed simultaneously.

```typescript
.concurrency(5) // Process 5 jobs at once
```

**Guidelines**:
- CPU-intensive: Match CPU cores
- I/O-intensive: 2-4x CPU cores
- Mixed: Start with CPU cores

---

### Max Attempts
Maximum retry attempts.

```typescript
.maxAttempts(3) // Retry up to 3 times
```

**Guidelines**:
- Critical jobs: 3-5 attempts
- Non-critical: 1-2 attempts
- Maintenance: 1 attempt

---

### Timeout
Maximum job processing time.

```typescript
.timeout(60000) // 1 minute timeout
```

**Guidelines**:
- Quick operations: 30 seconds
- Standard operations: 1-5 minutes
- Long-running: 10+ minutes

---

### Rate Limit
Maximum jobs per time window.

```typescript
.rateLimit(100, 60000) // 100 jobs per minute
```

**Guidelines**:
- Match external API limits
- Consider downstream capacity
- Monitor and adjust

---

### Circuit Breaker
Failure threshold and reset timeout.

```typescript
.circuitBreaker(5, 60000) // 5 failures, 60s reset
```

**Guidelines**:
- Critical services: Lower threshold (3-5)
- Non-critical: Higher threshold (10-20)
- Reset timeout: 30-60 seconds

---

## Preset Reference

### Compute
**For**: CPU-intensive jobs (image generation, AI)

```typescript
config: 'compute'
```

| Setting | Value |
|---------|-------|
| Concurrency | 3 |
| Max Attempts | 3 |
| Retry Delay | 10s |
| Timeout | 10 minutes |
| Rate Limit | 10/min |
| Dead Letter Queue | ✅ Enabled |
| Circuit Breaker | 5 failures, 60s reset |
| Deduplication | ✅ Enabled (1 hour) |
| Max Queue Size | 1000 |

---

### Notification
**For**: High-throughput jobs (notifications, webhooks)

```typescript
config: 'notification'
```

| Setting | Value |
|---------|-------|
| Concurrency | 20 |
| Max Attempts | 5 |
| Retry Delay | 2s |
| Timeout | 30 seconds |
| Rate Limit | 200/min |
| Dead Letter Queue | ✅ Enabled |
| Circuit Breaker | 10 failures, 30s reset |
| Deduplication | ✅ Enabled (30 min) |
| Max Queue Size | 5000 |

---

### Batch
**For**: Batch processing (credit operations, analytics)

```typescript
config: 'batch'
```

| Setting | Value |
|---------|-------|
| Concurrency | 5 |
| Max Attempts | 2 |
| Retry Delay | 5s |
| Timeout | 5 minutes |
| Rate Limit | 50/min |
| Dead Letter Queue | ✅ Enabled |
| Circuit Breaker | 3 failures, 60s reset |
| Deduplication | ❌ Disabled |
| Max Queue Size | 500 |

---

## Best Practices

### ✅ DO: Use Presets

```typescript
// Good: Use preset
config: 'batch'
```

### ❌ DON'T: Recreate Configs

```typescript
// Bad: Recreate entire config
config: {
  concurrency: 5,
  maxAttempts: 2,
  // ... many more properties
}
```

### ✅ DO: Match Configuration to Job Type

```typescript
// Good: Appropriate preset
config: 'compute' // For CPU-intensive
config: 'notification' // For high-throughput
```

### ❌ DON'T: Use Wrong Preset

```typescript
// Bad: Wrong preset
config: 'compute' // Too low concurrency for notifications
```

---

## Troubleshooting

### Configuration Validation Failed

**Error**: `Configuration validation failed`

**Solutions**:
1. Check validation errors in logs
2. Fix invalid values
3. Ensure all required fields present

### Queue Performance Issues

**Problem**: Queue too slow or too fast

**Solutions**:
1. Adjust concurrency
2. Review rate limits
3. Check timeout values
4. Monitor metrics

---

## Related Documentation

### Core Concepts
- **[Configuration](../02-core/configuration.md)** - Detailed configuration guide
- **[Architecture](../02-core/architecture.md)** - System design

### Reference
- **[Configuration Options](../04-reference/configuration-options.md)** - All options
- **[API Reference](../04-reference/api-reference.md)** - Builder API

### Advanced
- **[Performance](../05-advanced/performance.md)** - Performance tuning

---

**Next Steps**: [Configuration Details](../02-core/configuration.md) | [Performance Tuning](../05-advanced/performance.md)

