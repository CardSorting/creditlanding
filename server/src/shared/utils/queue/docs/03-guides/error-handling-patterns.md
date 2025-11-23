# Error Handling Patterns

> **Common error handling patterns and best practices**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Pattern 1: Validation Errors](#pattern-1-validation-errors)
- [Pattern 2: Network Errors](#pattern-2-network-errors)
- [Pattern 3: Timeout Errors](#pattern-3-timeout-errors)
- [Pattern 4: Service Errors](#pattern-4-service-errors)
- [Pattern 5: Conditional Retry](#pattern-5-conditional-retry)
- [Pattern 6: Error Recovery](#pattern-6-error-recovery)
- [Best Practices](#best-practices)
- [Related Documentation](#related-documentation)

---

## Overview

This guide covers common error handling patterns you'll use in job processors.

---

## Pattern 1: Validation Errors

**Use case**: Invalid input data

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const { userId } = context.job.data;
  
  if (!userId || userId.length === 0) {
    throw new JobValidationError('userId is required and cannot be empty', context.job.id);
  }
  
  // Process...
}
```

**Characteristics**:
- ✅ Non-retryable
- ✅ Clear error message
- ✅ Caught early

---

## Pattern 2: Network Errors

**Use case**: External API calls

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  try {
    await this.callExternalAPI(context.job.data);
  } catch (error) {
    // Automatically classified as NETWORK if error message contains network keywords
    // Will be retried automatically
    throw error;
  }
}
```

**Automatic Detection**:
- Errors with `'ECONNREFUSED'`, `'ETIMEDOUT'`, `'ENOTFOUND'`
- Errors with `'network'` or `'socket'` in message

---

## Pattern 3: Timeout Errors

**Use case**: Long-running operations

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  const timeout = 30000; // 30 seconds
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new JobTimeoutError('Operation timed out', context.job.id)), timeout)
  );
  
  await Promise.race([
    this.process(context.job.data),
    timeoutPromise,
  ]);
}
```

**Characteristics**:
- ✅ Retryable
- ✅ High severity
- ✅ Automatic retry (3 attempts, 5s delay)

---

## Pattern 4: Service Errors

**Use case**: Service unavailable

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  try {
    const service = this.getService<any>(ServiceNames.MY_SERVICE);
    await service.process(context.job.data);
  } catch (error) {
    // Automatically classified as EXTERNAL_SERVICE if status code in message
    // Will be retried automatically
    throw error;
  }
}
```

---

## Pattern 5: Conditional Retry

**Use case**: Retry based on error type

```typescript
protected shouldRetryOnError(error: unknown, context: JobExecutionContext<MyJobData>): boolean {
  // Don't retry validation errors
  if (error instanceof JobValidationError) {
    return false;
  }
  
  // Retry network errors
  if (error instanceof Error && error.message.includes('network')) {
    return true;
  }
  
  // Default: use error handler's decision
  return true;
}
```

---

## Pattern 6: Error Recovery

**Use case**: Cleanup on error

```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  let resource: any;
  
  try {
    resource = await this.acquireResource();
    await this.process(context.job.data);
  } catch (error) {
    // Cleanup resource
    if (resource) {
      await this.releaseResource(resource);
    }
    throw error;
  } finally {
    // Always cleanup
    if (resource) {
      await this.releaseResource(resource);
    }
  }
}
```

---

## Best Practices

### ✅ DO: Use Specific Error Types

```typescript
throw new JobValidationError('Invalid input', jobId);
throw new JobTimeoutError('Timeout', jobId);
```

### ❌ DON'T: Use Generic Errors

```typescript
throw new Error('Something went wrong');
```

### ✅ DO: Provide Context

```typescript
throw new JobProcessorError(
  `Failed to process order ${orderId}`,
  jobId,
  true,
  originalError
);
```

---

## Related Documentation

- **[Error Handling](../02-core/error-handling.md)** - Complete error system
- **[Job Processors](../02-core/job-processors.md)** - Using errors in processors

---

**Next Steps**: [Error Handling](../02-core/error-handling.md) | [Job Processors](../02-core/job-processors.md)

