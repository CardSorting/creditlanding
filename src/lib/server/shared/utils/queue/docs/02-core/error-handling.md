# Error Handling System

> **Centralized, intelligent error classification and handling**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [ErrorHandler](#errorhandler)
- [Error Classification](#error-classification)
- [Error Severity](#error-severity)
- [Usage](#usage)
- [Custom Error Types](#custom-error-types)
- [Error Handling Strategy](#error-handling-strategy)
- [Recovery Mechanisms](#recovery-mechanisms)
- [Logging](#logging)
- [Best Practices](#best-practices)
- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)
- [Related Documentation](#related-documentation)

---

## Overview

The centralized error handling system provides **intelligent error classification**, automatic retry strategies, and recovery mechanisms. It eliminates the need for manual error handling in each job processor.

### Key Benefits

| Benefit | Description |
|---------|-------------|
| **Automatic Classification** | Errors classified by type |
| **Retry Strategies** | Automatic retry decisions |
| **Severity Levels** | Error severity assessment |
| **Recovery Mechanisms** | Custom recovery functions |
| **External Notifications** | Critical error alerting |

---

## Quick Start

### Automatic Handling

Errors are **automatically handled** in `BaseJobProcessor`:

```typescript
// In BaseJobProcessor.process()
try {
  await this.executeJob(context);
} catch (error) {
  // Automatic error handling
  const errorHandling = await ErrorHandler.handle(error, {
    jobId: job.id,
    operation: jobName,
    jobName,
  });
  
  // Retry decision based on classification
  if (errorHandling.shouldRetry) {
    throw error; // Queue will retry
  }
}
```

**No manual error handling needed!**

---

## ErrorHandler

### Location
`jobs/errors/ErrorHandler.ts`

### Purpose
- ✅ Automatic error classification
- ✅ Retry strategy determination
- ✅ Error severity assessment
- ✅ Recovery mechanism execution
- ✅ External notification support

---

## Error Classification

### Error Categories

#### VALIDATION
Input validation errors. **Non-retryable**.

```typescript
// Automatically classified
throw new JobValidationError('Invalid input', jobId);
```

**Characteristics**:
- Non-retryable
- Medium severity
- Clear error messages

---

#### NETWORK
Network connectivity issues. **Retryable** (5 attempts, 2s delay).

```typescript
// Automatically detected from error message
throw new Error('ECONNREFUSED: Connection refused');
```

**Detection**:
- `'network'` in message
- `'ECONNREFUSED'`, `'ETIMEDOUT'`, `'ENOTFOUND'`
- `'socket'` in message

---

#### TIMEOUT
Operation timeouts. **Retryable** (3 attempts, 5s delay).

```typescript
// Automatically detected
throw new JobTimeoutError('Operation timed out', jobId);
```

**Detection**:
- `'timeout'` in message
- `'timed out'` in message

---

#### PERMISSION
Authorization errors. **Non-retryable**.

```typescript
// Automatically detected
throw new Error('Unauthorized access');
```

**Detection**:
- `'permission'`, `'unauthorized'`, `'forbidden'`
- `'access denied'` in message

---

#### RESOURCE
Resource exhaustion. **Non-retryable**.

```typescript
// Automatically detected
throw new Error('Out of memory');
```

**Detection**:
- `'resource'`, `'memory'`, `'disk'`, `'quota'` in message

---

#### BUSINESS_LOGIC
Application logic errors. **Conditionally retryable**.

```typescript
throw new JobProcessorError('Business logic error', jobId, true); // retryable
```

---

#### EXTERNAL_SERVICE
Third-party service failures. **Retryable** (3 attempts, 3s delay).

```typescript
// Automatically detected from status codes
throw new Error('Service unavailable 503');
```

**Detection**:
- `'api'`, `'service unavailable'`
- HTTP status codes: `'503'`, `'502'`, `'500'`

---

#### UNKNOWN
Unclassified errors. **Non-retryable** by default.

---

## Error Severity

### Levels

| Level | Description | Log Level | Notification |
|-------|-------------|-----------|--------------|
| **LOW** | Minor issues | `debug` | No |
| **MEDIUM** | Moderate issues | `info` | No |
| **HIGH** | Significant issues | `warn` | Optional |
| **CRITICAL** | Critical issues | `error` | Yes |

### Automatic Assignment

```typescript
// Validation errors → MEDIUM
// Network errors → MEDIUM
// Timeout errors → HIGH
// Permission errors → HIGH
// Resource errors → CRITICAL
// External service errors → MEDIUM
// Unknown errors → HIGH
```

---

## Usage

### Automatic Handling

Errors are automatically handled in `BaseJobProcessor` - **no code needed**.

### Manual Classification

```typescript
import { ErrorHandler } from '../errors/ErrorHandler';

const classification = ErrorHandler.classify(error, {
  jobId: 'job-1',
  operation: 'processOrder',
});

console.log(classification.category); // ErrorCategory.NETWORK
console.log(classification.severity); // ErrorSeverity.MEDIUM
console.log(classification.retryable); // true
```

### Manual Handling

```typescript
const result = await ErrorHandler.handle(error, {
  jobId: 'job-1',
  operation: 'processOrder',
  jobName: 'Order Processing',
});

// result.shouldRetry - whether to retry
// result.handled - whether error was handled
```

---

## Custom Error Types

### JobProcessorError
Generic job processor error.

```typescript
throw new JobProcessorError(
  'Operation failed',
  jobId,
  true, // retryable
  originalError // cause
);
```

### JobValidationError
Input validation error. **Non-retryable**.

```typescript
throw new JobValidationError('Invalid userId', jobId);
```

### JobTimeoutError
Operation timeout. **Retryable**.

```typescript
throw new JobTimeoutError('Operation timed out', jobId);
```

---

## Error Handling Strategy

### Interface

```typescript
interface ErrorHandlingStrategy {
  retryable: boolean;
  maxRetries?: number;
  retryDelay?: number;
  shouldLog: boolean;
  severity: ErrorSeverity;
  notify?: boolean;
  recover?: (error: unknown, context: any) => Promise<void> | void;
}
```

### Default Strategies

| Error Type | Retryable | Max Retries | Retry Delay | Severity |
|------------|-----------|-------------|-------------|----------|
| Validation | ❌ No | - | - | MEDIUM |
| Network | ✅ Yes | 5 | 2s | MEDIUM |
| Timeout | ✅ Yes | 3 | 5s | HIGH |
| Permission | ❌ No | - | - | HIGH |
| Resource | ❌ No | - | - | CRITICAL |
| External Service | ✅ Yes | 3 | 3s | MEDIUM |
| Unknown | ❌ No | - | - | HIGH |

---

## Recovery Mechanisms

### Custom Recovery

```typescript
// In error classification
{
  retryable: true,
  recover: async (error, context) => {
    // Custom recovery logic
    await cleanupResources(context.jobId);
    await resetConnection();
  },
}
```

### Automatic Recovery

Recovery functions are automatically executed when provided.

---

## Logging

### Automatic Logging

Errors are automatically logged based on severity:

- **LOW**: `logger.debug()`
- **MEDIUM**: `logger.info()`
- **HIGH**: `logger.warn()`
- **CRITICAL**: `logger.error()`

### Log Context

```typescript
logger.error('Error handled', {
  category: ErrorCategory.NETWORK,
  severity: ErrorSeverity.MEDIUM,
  message: 'Connection refused',
  jobId: 'job-1',
  operation: 'processOrder',
  jobName: 'Order Processing',
  retryable: true,
});
```

---

## Best Practices

### ✅ DO: Use Specific Error Types

```typescript
// Good: Specific error type
throw new JobValidationError('Invalid input', jobId);
```

### ❌ DON'T: Use Generic Errors

```typescript
// Bad: Generic error
throw new Error('Invalid input');
```

### ✅ DO: Provide Context

```typescript
// Good: Context in error
throw new JobProcessorError(
  `Failed to process order ${orderId}`,
  jobId,
  true,
  originalError
);
```

### ❌ DON'T: Swallow Errors

```typescript
// Bad: Swallow errors
try {
  await this.process();
} catch (error) {
  // Swallowed - no handling
}
```

---

## Common Patterns

### Pattern 1: Validation Error

```typescript
if (!data.userId) {
  throw new JobValidationError('userId is required', jobId);
}
```

### Pattern 2: Timeout Error

```typescript
const timeout = setTimeout(() => {
  throw new JobTimeoutError('Operation timed out', jobId);
}, 30000);
```

### Pattern 3: Retryable Error

```typescript
throw new JobProcessorError('Temporary failure', jobId, true); // retryable
```

### Pattern 4: Non-Retryable Error

```typescript
throw new JobProcessorError('Permanent failure', jobId, false); // non-retryable
```

---

## Troubleshooting

### Error Not Classified Correctly

**Problem**: Error classified as UNKNOWN

**Solutions**:
1. ✅ Use specific error types
2. ✅ Check error message format
3. ✅ Add custom classification if needed

### Too Many Retries

**Problem**: Non-retryable errors being retried

**Solutions**:
1. ✅ Use `JobValidationError` for validation errors
2. ✅ Set `retryable: false` explicitly
3. ✅ Check error classification

---

## Related Documentation

### Core Concepts
- **[Job Processors](../02-core/job-processors.md)** - Using error handling
- **[Validation](../02-core/validation.md)** - Validation errors

### Guides
- **[Error Handling Patterns](../03-guides/error-handling-patterns.md)** - Common patterns

### Reference
- **[API Reference](../04-reference/api-reference.md)** - ErrorHandler API

---

**Next Steps**: [Error Handling Patterns](../03-guides/error-handling-patterns.md) | [Job Processors](../02-core/job-processors.md)
