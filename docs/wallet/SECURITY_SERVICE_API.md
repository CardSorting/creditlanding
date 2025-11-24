# SecurityService API Reference

## Overview

`SecurityService` is the **single source of truth** for all wallet security operations. It provides a centralized, unified API for all security features with minimal boilerplate and maximum clarity.

## Core Principle

**All security operations go through SecurityService.**

```typescript
import { SecurityService } from '@/services/wallet';

// ✅ Use SecurityService (recommended)
const validation = await SecurityService.validateOperation('claim');
const headers = SecurityService.getSecurityHeaders(validation.context);

// ❌ Don't import security utilities directly
// import { rateLimiter } from '@/services/wallet/security';
```

## API Methods

### 1. validateOperation()

Main entry point for all security validation.

**Signature:**
```typescript
static async validateOperation(
  operation: WalletOperation,
  options?: {
    userId?: string;
    idempotencyKey?: string;
    amount?: number;
  }
): Promise<SecurityValidationResult>
```

**What it does:**
- Validates operation type
- Checks permissions (RBAC)
- Validates user ID
- Checks rate limits (per-operation and per-IP)
- Checks operation lock
- Creates secure request metadata
- Validates metadata
- Performs anomaly detection
- Generates HMAC signature
- Manages session security
- Creates security context

**Returns:**
```typescript
{
  allowed: boolean;
  error?: WalletError;
  context?: OperationSecurityContext;
}
```

**Example:**
```typescript
const validation = await SecurityService.validateOperation('claim', {
  userId: 'user123',
  amount: 100,
});

if (!validation.allowed || !validation.context) {
  throw validation.error;
}

const { context } = validation;
// context contains all security data
```

### 2. getSecurityHeaders()

Get all security headers for API requests.

**Signature:**
```typescript
static getSecurityHeaders(
  context: OperationSecurityContext
): Record<string, string>
```

**Returns:**
```typescript
{
  'X-Idempotency-Key': string;
  'X-Nonce': string;
  'X-Timestamp': string;
  'X-Signature'?: string;
  'X-Client-Fingerprint'?: string;
  'X-Session-Id'?: string;
  'X-Anomaly-Risk-Score'?: string;
}
```

**Example:**
```typescript
const validation = await SecurityService.validateOperation('claim');
const headers = SecurityService.getSecurityHeaders(validation.context);

// Use in API request
const response = await fetch('/api/wallet', {
  headers: {
    ...headers,
    'Content-Type': 'application/json',
  },
});
```

### 3. releaseOperation()

Release operation lock after operation completes.

**Signature:**
```typescript
static releaseOperation(operation: WalletOperation): void
```

**Example:**
```typescript
try {
  const validation = await SecurityService.validateOperation('claim');
  // ... perform operation
} finally {
  SecurityService.releaseOperation('claim');
}
```

### 4. logOperationCompletion()

Log operation completion for audit and security monitoring.

**Signature:**
```typescript
static logOperationCompletion(
  context: OperationSecurityContext,
  success: boolean,
  error?: WalletError
): void
```

**Example:**
```typescript
const validation = await SecurityService.validateOperation('claim');
try {
  // ... perform operation
  SecurityService.logOperationCompletion(validation.context, true);
} catch (error) {
  SecurityService.logOperationCompletion(validation.context, false, error);
} finally {
  SecurityService.releaseOperation('claim');
}
```

### 5. getSecurityStatus()

Get security status for monitoring and alerts.

**Signature:**
```typescript
static getSecurityStatus(
  operation: WalletOperation,
  userId?: string
): SecurityStatus
```

**Returns:**
```typescript
{
  isSecure: boolean;
  securityScore: number; // 0-100
  recentEvents: SecurityEvent[];
  rateLimitStatus?: {
    used: number;
    limit: number;
    windowMs: number;
    resetAt: number;
  };
  warnings: string[];
  recommendations: string[];
}
```

**Example:**
```typescript
const status = SecurityService.getSecurityStatus('claim', userId);

if (!status.isSecure) {
  console.warn('Security warnings:', status.warnings);
  console.warn('Recommendations:', status.recommendations);
}

// Check rate limit
if (status.rateLimitStatus) {
  console.log(`Rate limit: ${status.rateLimitStatus.used}/${status.rateLimitStatus.limit}`);
  console.log(`Resets at: ${new Date(status.rateLimitStatus.resetAt)}`);
}
```

### 6. validateResponse()

Validate response structure from API.

**Signature:**
```typescript
static validateResponse(data: unknown): { valid: boolean; error?: string }
```

**Example:**
```typescript
const response = await fetch('/api/wallet');
const data = await response.json();

const validation = SecurityService.validateResponse(data);
if (!validation.valid) {
  throw new Error(validation.error);
}
```

### 7. sanitizeError()

Sanitize error message to prevent information leakage.

**Signature:**
```typescript
static sanitizeError(error: Error | WalletError): string
```

**Example:**
```typescript
try {
  // ... operation
} catch (error) {
  const safeMessage = SecurityService.sanitizeError(error);
  showError(safeMessage); // Safe to display to user
}
```

## Complete Example

```typescript
import { SecurityService } from '@/services/wallet';

async function performSecureOperation() {
  // 1. Validate operation
  const validation = await SecurityService.validateOperation('claim', {
    userId: 'user123',
    amount: 100,
  });

  if (!validation.allowed || !validation.context) {
    throw validation.error;
  }

  const { context } = validation;

  try {
    // 2. Get security headers
    const headers = SecurityService.getSecurityHeaders(context);

    // 3. Make API request
    const response = await fetch('/api/wallet/claim', {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount: 100 }),
    });

    const data = await response.json();

    // 4. Validate response
    const responseValidation = SecurityService.validateResponse(data);
    if (!responseValidation.valid) {
      throw new Error(responseValidation.error);
    }

    // 5. Log success
    SecurityService.logOperationCompletion(context, true);

    return data;
  } catch (error) {
    // 6. Log failure
    const walletError = error instanceof WalletError ? error : new WalletError({...});
    SecurityService.logOperationCompletion(context, false, walletError);
    throw error;
  } finally {
    // 7. Release operation lock
    SecurityService.releaseOperation('claim');
  }
}
```

## Integration with Wallet Actions

All wallet actions automatically use SecurityService:

```typescript
import { loadWalletAction, claimCreditsAction } from '@/services/wallet/actions';

// These automatically use SecurityService
await loadWalletAction();
await claimCreditsAction();
```

## Security Features Included

All security features are automatically applied:

1. **Rate Limiting** - Per-operation and per-IP
2. **Operation Locking** - Prevents concurrent operations
3. **Input Validation** - All inputs validated and sanitized
4. **Permission Checking** - Role-based access control
5. **Anomaly Detection** - Behavioral analysis
6. **Session Security** - Session validation and timeout
7. **HMAC Signing** - Cryptographic request integrity
8. **IP Tracking** - Device fingerprinting
9. **Event Correlation** - Security event aggregation
10. **Audit Logging** - Comprehensive logging
11. **Response Validation** - Response structure validation
12. **Error Sanitization** - Secure error messages

## Benefits

### 1. Single Source of Truth

All security logic in one place:
- No duplicate code
- Consistent behavior
- Easy to update

### 2. DRY Principles

No repeated security logic:
- Single implementation
- Reusable methods
- Consistent results

### 3. Reduced Boilerplate

Minimal code needed:
- Single import
- Simple method calls
- Automatic features

### 4. Clear Understanding

Simple, clear API:
- Self-documenting methods
- Clear naming
- Well-documented

### 5. Better Maintainability

Single place to update:
- Easy to add features
- Easy to fix bugs
- Easy to understand

## Best Practices

### 1. Always Use SecurityService

```typescript
// ✅ Correct
import { SecurityService } from '@/services/wallet';
const validation = await SecurityService.validateOperation('claim');

// ❌ Avoid
import { rateLimiter } from '@/services/wallet/security';
rateLimiter.checkRateLimit('claim');
```

### 2. Use Context from Validation

```typescript
// ✅ Correct
const validation = await SecurityService.validateOperation('claim');
if (!validation.allowed || !validation.context) {
  throw validation.error;
}
const headers = SecurityService.getSecurityHeaders(validation.context);

// ❌ Avoid
const headers = {
  'X-Idempotency-Key': generateIdempotencyKey(...),
  // ... manual construction
};
```

### 3. Always Release Operation

```typescript
// ✅ Correct
try {
  const validation = await SecurityService.validateOperation('claim');
  // ... operation
} finally {
  SecurityService.releaseOperation('claim');
}

// ❌ Avoid
const validation = await SecurityService.validateOperation('claim');
// ... operation (forgot to release)
```

### 4. Log Operation Completion

```typescript
// ✅ Correct
try {
  SecurityService.logOperationCompletion(context, true);
} catch (error) {
  SecurityService.logOperationCompletion(context, false, error);
}

// ❌ Avoid
// ... operation (forgot to log)
```

## Internal Implementation

SecurityService uses internal implementation modules:

- `security.ts` - Core security utilities (rate limiting, validation, etc.)
- `securityAdvanced.ts` - Advanced security features (HMAC, anomaly detection, etc.)

These are **private implementation details** and should not be imported directly.

## Conclusion

SecurityService provides:

- **Single Source of Truth** - All security in one place
- **DRY Principles** - No duplicate code
- **Reduced Boilerplate** - Simple API
- **Clear Understanding** - Easy to use and maintain
- **Better Maintainability** - Single place to update

All wallet operations automatically use SecurityService for comprehensive security hardening.

For questions or issues, refer to the security documentation or contact the development team.

