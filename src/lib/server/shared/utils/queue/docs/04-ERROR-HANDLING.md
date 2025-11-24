# Error Handling System

## Overview

The centralized error handling system provides intelligent error classification, automatic retry strategies, and recovery mechanisms. It eliminates the need for manual error handling in each job processor.

## ErrorHandler

### Location
`jobs/errors/ErrorHandler.ts`

### Purpose
- Automatic error classification
- Retry strategy determination
- Error severity assessment
- Recovery mechanism execution
- External notification support

## Error Classification

### Error Categories

#### VALIDATION
Input validation errors. **Non-retryable**.

```typescript
// Automatically classified
throw new JobValidationError('Invalid input', jobId);
```

#### NETWORK
Network connectivity issues. **Retryable** (5 attempts, 2s delay).

```typescript
// Automatically detected from error message
throw new Error('ECONNREFUSED: Connection refused');
```

#### TIMEOUT
Operation timeouts. **Retryable** (3 attempts, 5s delay).

```typescript
// Automatically detected
throw new JobTimeoutError('Operation timed out', jobId);
```

#### PERMISSION
Authorization errors. **Non-retryable**.

```typescript
// Automatically detected
throw new Error('Unauthorized access');
```

#### RESOURCE
Resource exhaustion. **Non-retryable**.

```typescript
// Automatically detected
throw new Error('Out of memory');
```

#### BUSINESS_LOGIC
Application logic errors. **Conditionally retryable**.

```typescript
throw new JobProcessorError('Business logic error', jobId, true); // retryable
```

#### EXTERNAL_SERVICE
Third-party service failures. **Retryable** (3 attempts, 3s delay).

```typescript
// Automatically detected from status codes
throw new Error('Service unavailable 503');
```

#### UNKNOWN
Unclassified errors. **Non-retryable** by default.

## Error Severity

### Levels

- **LOW**: Minor issues, debug level logging
- **MEDIUM**: Moderate issues, info level logging
- **HIGH**: Significant issues, warn level logging
- **CRITICAL**: Critical issues, error level logging + notifications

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

## Usage

### Automatic Handling

Errors are automatically handled in `BaseJobProcessor`:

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

#### Validation Errors
```typescript
{
  retryable: false,
  shouldLog: true,
  severity: ErrorSeverity.MEDIUM,
}
```

#### Network Errors
```typescript
{
  retryable: true,
  maxRetries: 5,
  retryDelay: 2000,
  shouldLog: true,
  severity: ErrorSeverity.MEDIUM,
}
```

#### Timeout Errors
```typescript
{
  retryable: true,
  maxRetries: 3,
  retryDelay: 5000,
  shouldLog: true,
  severity: ErrorSeverity.HIGH,
}
```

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

Recovery functions are automatically executed when provided:

```typescript
const result = await ErrorHandler.handle(error, context);
// Recovery function executed if provided
```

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

## External Notifications

### Critical Errors

Critical errors automatically trigger notifications:

```typescript
if (classification.severity === ErrorSeverity.CRITICAL && classification.strategy.notify) {
  // TODO: Implement external notification (e.g., Sentry, PagerDuty)
  logger.warn('Critical error notification required', {
    category: classification.category,
    message: classification.message,
    jobId: context.jobId,
  });
}
```

## Best Practices

### 1. Use Specific Error Types
✅ **Good**: Specific error type
```typescript
throw new JobValidationError('Invalid input', jobId);
```

❌ **Bad**: Generic error
```typescript
throw new Error('Invalid input');
```

### 2. Provide Context
✅ **Good**: Context in error
```typescript
throw new JobProcessorError(
  `Failed to process order ${orderId}`,
  jobId,
  true,
  originalError
);
```

❌ **Bad**: No context
```typescript
throw new Error('Failed');
```

### 3. Set Retryability Correctly
✅ **Good**: Explicit retryability
```typescript
throw new JobProcessorError('Temporary failure', jobId, true); // retryable
throw new JobProcessorError('Permanent failure', jobId, false); // non-retryable
```

❌ **Bad**: Default retryability
```typescript
throw new JobProcessorError('Failure', jobId); // May retry incorrectly
```

### 4. Don't Catch and Swallow
✅ **Good**: Let error propagate
```typescript
// ErrorHandler will handle it
await this.processOrder(orderId);
```

❌ **Bad**: Swallow errors
```typescript
try {
  await this.processOrder(orderId);
} catch (error) {
  // Swallowed - no handling
}
```

## Error Extraction

### Safe Error Info

```typescript
const errorInfo = ErrorHandler.extractErrorInfo(error);

// Returns:
// {
//   message: string,
//   stack?: string,
//   name?: string,
// }
```

## Testing

### Test Error Classification
```typescript
describe('ErrorHandler', () => {
  it('should classify network errors', () => {
    const error = new Error('ECONNREFUSED');
    const classification = ErrorHandler.classify(error);
    
    expect(classification.category).toBe(ErrorCategory.NETWORK);
    expect(classification.retryable).toBe(true);
  });
});
```

### Test Error Handling
```typescript
it('should handle errors correctly', async () => {
  const error = new Error('Test error');
  const result = await ErrorHandler.handle(error, {
    jobId: 'job-1',
    operation: 'test',
  });
  
  expect(result.handled).toBe(true);
});
```

## Integration with Queue

### Automatic Retry

The queue system uses error classification to determine retries:

```typescript
// In queue processing
try {
  await processor.process(job);
} catch (error) {
  const classification = ErrorHandler.classify(error);
  
  if (classification.retryable) {
    // Queue will retry based on maxAttempts and retryDelay
    throw error;
  } else {
    // Move to dead letter queue
    await deadLetterQueue.add(job);
  }
}
```

## Common Error Patterns

### Network Errors
```typescript
// Automatically detected from:
// - 'network' in message
// - 'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND'
// - 'socket' in message
```

### Timeout Errors
```typescript
// Automatically detected from:
// - 'timeout' in message
// - 'timed out' in message
```

### Permission Errors
```typescript
// Automatically detected from:
// - 'permission' in message
// - 'unauthorized' in message
// - 'forbidden' in message
// - 'access denied' in message
```

### Resource Errors
```typescript
// Automatically detected from:
// - 'resource' in message
// - 'memory' in message
// - 'disk' in message
// - 'quota' in message
```

## Troubleshooting

### Error Not Classified Correctly
**Problem**: Error classified as UNKNOWN

**Solution**: 
1. Check error message format
2. Add custom classification if needed
3. Use specific error types

### Too Many Retries
**Problem**: Non-retryable errors being retried

**Solution**:
1. Use `JobValidationError` for validation errors
2. Set `retryable: false` explicitly
3. Check error classification

### Missing Error Context
**Problem**: Error logs lack context

**Solution**:
1. Provide jobId in error context
2. Include operation name
3. Add custom metadata

