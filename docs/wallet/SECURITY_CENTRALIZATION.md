# Wallet Security Centralization

## Overview

The wallet security system has been centralized into a single `SecurityService` class that serves as the single source of truth for all security operations. This refactoring follows DRY principles, reduces boilerplate, and improves maintainability and clarity.

## Architecture

### Single Source of Truth: SecurityService

All security operations are centralized in `SecurityService`:

```typescript
import { SecurityService } from '@/services/wallet';

// Validate operation (includes all security checks)
const validation = await SecurityService.validateOperation('claim', {
  userId: 'user123',
  idempotencyKey: 'key123',
  amount: 100,
});

// Get security headers for API requests
const headers = SecurityService.getSecurityHeaders(validation.context);

// Release operation lock
SecurityService.releaseOperation('claim');

// Log operation completion
SecurityService.logOperationCompletion(context, true);

// Get security status for monitoring
const status = SecurityService.getSecurityStatus('claim', userId);

// Validate response
const responseValidation = SecurityService.validateResponse(data);

// Sanitize error
const sanitized = SecurityService.sanitizeError(error);
```

## Security Features

All security features are integrated into `SecurityService`:

1. **Operation Validation** - `validateOperation()` - Single method for all security checks
2. **Header Generation** - `getSecurityHeaders()` - Centralized header generation
3. **Resource Management** - `releaseOperation()` - Clean resource management
4. **Operation Logging** - `logOperationCompletion()` - Centralized logging
5. **Status Monitoring** - `getSecurityStatus()` - Security status monitoring
6. **Response Validation** - `validateResponse()` - Response validation
7. **Error Sanitization** - `sanitizeError()` - Error sanitization

## Benefits

### 1. Single Source of Truth

All security logic is in one place:

- No duplicate security code
- Single place to update security features
- Consistent security behavior across all operations

### 2. DRY Principles

No repeated security logic:

- Security validation in one place
- Header generation in one place
- Error handling in one place

### 3. Reduced Boilerplate

Minimal code needed:

**Before**:
```typescript
// Multiple imports
import { SecurityMiddleware } from './security';
import { generateHMACSignature } from './securityAdvanced';
import { validateSecurityHeaders } from './securityAdvanced';
// ... more imports

// Multiple security checks
const securityCheck = await SecurityMiddleware.validateOperation(...);
const hmac = await generateHMACSignature(...);
const headers = { ... }; // Manual header construction
```

**After**:
```typescript
// Single import
import { SecurityService } from '@/services/wallet';

// Single method call
const validation = await SecurityService.validateOperation(...);
const headers = SecurityService.getSecurityHeaders(validation.context);
```

### 4. Clear Understanding

Simple, clear API:

- `validateOperation()` - Does all security validation
- `getSecurityHeaders()` - Gets all security headers
- `getSecurityStatus()` - Gets security status
- `releaseOperation()` - Releases resources

### 5. Easy Maintenance

Single place to update:

- Add new security feature? Update `SecurityService`
- Change security logic? Update `SecurityService`
- Fix security bug? Fix in one place

## Usage Examples

### Basic Usage

```typescript
import { SecurityService } from '@/services/wallet';
import { loadWalletAction } from '@/services/wallet/actions';

// All wallet actions automatically use SecurityService
const result = await loadWalletAction();
```

### Advanced Usage

```typescript
import { SecurityService } from '@/services/wallet';

// Validate operation before executing
const validation = await SecurityService.validateOperation('claim', {
  userId: 'user123',
  amount: 100,
});

if (!validation.allowed) {
  throw validation.error;
}

// Use security context
const { context } = validation;

// Get security headers for API request
const headers = SecurityService.getSecurityHeaders(context);

// Make API request with security headers
const response = await fetch('/api/wallet', {
  headers: {
    ...headers,
    'Content-Type': 'application/json',
  },
});

// After operation completes
SecurityService.logOperationCompletion(context, true);
SecurityService.releaseOperation('claim');
```

### Security Status Monitoring

```typescript
import { SecurityService } from '@/services/wallet';

// Get security status for monitoring
const status = SecurityService.getSecurityStatus('claim', userId);

if (!status.isSecure) {
  console.warn('Security warnings:', status.warnings);
  console.warn('Recommendations:', status.recommendations);
}

// Check rate limit status
const rateLimitStatus = status.rateLimitStatus;
if (rateLimitStatus) {
  console.log(`Rate limit: ${rateLimitStatus.used}/${rateLimitStatus.limit}`);
}
```

## Security Features Included

All security features are automatically applied:

### 1. Rate Limiting
- Per-operation rate limits
- Per-IP rate limits
- Automatic tracking and enforcement

### 2. Operation Locking
- Prevents concurrent operations
- Automatic lock release
- Timeout handling

### 3. Input Validation
- All inputs validated
- Automatic sanitization
- Type checking

### 4. Permission Checking
- Role-based access control
- Automatic permission validation
- Clear permission errors

### 5. Anomaly Detection
- Behavioral analysis
- Risk score calculation
- Automatic blocking of high-risk operations

### 6. Session Security
- Session validation
- IP and fingerprint binding
- Session timeout

### 7. Request Signing
- HMAC signature generation
- Request integrity validation
- Replay attack prevention

### 8. IP Tracking
- Client fingerprinting
- IP change detection
- Device tracking

### 9. Security Logging
- Comprehensive audit logs
- Security event correlation
- Event aggregation

### 10. Error Handling
- Error sanitization
- Secure error messages
- No information leakage

## Integration

### Automatic Integration

All wallet actions automatically use `SecurityService`:

```typescript
import { loadWalletAction, claimCreditsAction } from '@/services/wallet/actions';

// These automatically use SecurityService
await loadWalletAction();
await claimCreditsAction();
```

### Manual Integration

For custom operations:

```typescript
import { SecurityService } from '@/services/wallet';

async function customWalletOperation() {
  // 1. Validate operation
  const validation = await SecurityService.validateOperation('transaction', {
    userId: 'user123',
    amount: 50,
  });

  if (!validation.allowed) {
    throw validation.error;
  }

  // 2. Get security headers
  const headers = SecurityService.getSecurityHeaders(validation.context);

  // 3. Make API request
  const response = await fetch('/api/transaction', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount: 50 }),
  });

  // 4. Validate response
  const data = await response.json();
  const responseValidation = SecurityService.validateResponse(data);
  if (!responseValidation.valid) {
    throw new Error(responseValidation.error);
  }

  // 5. Log completion
  SecurityService.logOperationCompletion(validation.context, true);

  // 6. Release operation
  SecurityService.releaseOperation('transaction');

  return data;
}
```

## API Reference

### SecurityService.validateOperation()

Main entry point for security validation:

```typescript
const validation = await SecurityService.validateOperation(
  operation: WalletOperation,
  options?: {
    userId?: string;
    idempotencyKey?: string;
    amount?: number;
  }
): Promise<SecurityValidationResult>
```

**Returns**: `{ allowed: boolean; error?: WalletError; context?: OperationSecurityContext }`

### SecurityService.getSecurityHeaders()

Get all security headers for API requests:

```typescript
const headers = SecurityService.getSecurityHeaders(
  context: OperationSecurityContext
): Record<string, string>
```

**Returns**: Object with all security headers (`X-Idempotency-Key`, `X-Nonce`, etc.)

### SecurityService.releaseOperation()

Release operation lock:

```typescript
SecurityService.releaseOperation(operation: WalletOperation): void
```

### SecurityService.logOperationCompletion()

Log operation completion:

```typescript
SecurityService.logOperationCompletion(
  context: OperationSecurityContext,
  success: boolean,
  error?: WalletError
): void
```

### SecurityService.getSecurityStatus()

Get security status for monitoring:

```typescript
const status = SecurityService.getSecurityStatus(
  operation: WalletOperation,
  userId?: string
): SecurityStatus
```

### SecurityService.validateResponse()

Validate response structure:

```typescript
const validation = SecurityService.validateResponse(
  data: unknown
): { valid: boolean; error?: string }
```

### SecurityService.sanitizeError()

Sanitize error message:

```typescript
const sanitized = SecurityService.sanitizeError(
  error: Error | WalletError
): string
```

## Migration from Old Security Code

### Before (Distributed)

```typescript
import { SecurityMiddleware } from './security';
import { generateHMACSignature } from './securityAdvanced';
import { validateSecurityHeaders } from './securityAdvanced';

// Multiple method calls
const securityCheck = await SecurityMiddleware.validateOperation(...);
const hmac = await generateHMACSignature(...);
const headers = {
  'X-Idempotency-Key': securityCheck.context.metadata.idempotencyKey,
  'X-Nonce': securityCheck.context.metadata.nonce,
  // ... more manual header construction
};
```

### After (Centralized)

```typescript
import { SecurityService } from '@/services/wallet';

// Single method call
const validation = await SecurityService.validateOperation(...);
const headers = SecurityService.getSecurityHeaders(validation.context);
```

## Code Organization

### File Structure

```
src/services/wallet/
├── securityService.ts     # Centralized security service (single source of truth)
├── security.ts            # Core security utilities (rate limiting, validation, etc.)
├── securityAdvanced.ts    # Advanced security features (HMAC, anomaly detection, etc.)
├── actionExecutor.ts      # Uses SecurityService
├── walletService.ts       # Uses SecurityService for headers
├── actions.ts             # Uses SecurityService via actionExecutor
└── ...
```

### SecurityService Responsibilities

1. **Operation Validation** - All security checks in one place
2. **Header Generation** - Centralized header creation
3. **Resource Management** - Operation locking and cleanup
4. **Logging** - Security event logging
5. **Monitoring** - Security status monitoring
6. **Response Validation** - Response structure validation
7. **Error Handling** - Error sanitization

### Separation of Concerns

- **SecurityService** - Security orchestration (what to do)
- **security.ts** - Core security utilities (how to do it)
- **securityAdvanced.ts** - Advanced security features (specialized tools)

## Benefits Summary

### Maintainability

- ✅ Single place to update security
- ✅ Clear, simple API
- ✅ Easy to understand
- ✅ Consistent behavior

### DRY Principles

- ✅ No duplicate security code
- ✅ Reusable security utilities
- ✅ Consistent implementation

### Reduced Boilerplate

- ✅ Single import for all security
- ✅ Simple method calls
- ✅ Automatic security features

### Clarity

- ✅ Clear naming conventions
- ✅ Simple API surface
- ✅ Well-documented
- ✅ Easy to understand

## Testing

### Test SecurityService

```typescript
import { SecurityService } from '@/services/wallet';

// Test validation
const validation = await SecurityService.validateOperation('claim');
expect(validation.allowed).toBe(true);

// Test header generation
const headers = SecurityService.getSecurityHeaders(validation.context);
expect(headers['X-Idempotency-Key']).toBeDefined();

// Test status monitoring
const status = SecurityService.getSecurityStatus('claim');
expect(status.isSecure).toBe(true);
```

## Best Practices

### 1. Always Use SecurityService

Don't bypass security:

```typescript
// ❌ Don't do this
const headers = {
  'X-Idempotency-Key': generateIdempotencyKey(...),
  // ... manual header construction
};

// ✅ Do this
const validation = await SecurityService.validateOperation(...);
const headers = SecurityService.getSecurityHeaders(validation.context);
```

### 2. Use Centralized Methods

Use SecurityService methods instead of direct utilities:

```typescript
// ❌ Don't do this
import { sanitizeErrorMessage } from './security';
const sanitized = sanitizeErrorMessage(error);

// ✅ Do this
import { SecurityService } from '@/services/wallet';
const sanitized = SecurityService.sanitizeError(error);
```

### 3. Release Resources

Always release operation locks:

```typescript
try {
  const validation = await SecurityService.validateOperation(...);
  // ... operation
} finally {
  SecurityService.releaseOperation('claim');
}
```

## Conclusion

The centralized `SecurityService` provides:

- **Single Source of Truth** - All security in one place
- **DRY Principles** - No duplicate code
- **Reduced Boilerplate** - Simple API
- **Clear Understanding** - Easy to use and maintain
- **Better Maintainability** - Single place to update

All wallet operations automatically use `SecurityService` for comprehensive security hardening following industry best practices.

For questions or issues, refer to the security documentation or contact the development team.

