# Wallet Security Migration Guide

## Overview

This guide describes the migration to use modern wallet security features throughout the codebase. All wallet operations now include comprehensive security hardening following industry best practices.

## Migration Status

✅ **Completed**: All wallet operations now use modern security features by default.

## Security Features Enabled

### 1. Automatic Security Validation

All wallet operations automatically go through security validation:

- **Rate Limiting**: Per-operation and per-IP rate limits
- **Operation Locking**: Prevents concurrent operations
- **Input Validation**: All inputs validated and sanitized
- **Permission Checking**: Role-based access control
- **Anomaly Detection**: Behavioral analysis for suspicious patterns
- **Session Security**: Session validation and timeout management
- **HMAC Signing**: Cryptographic request integrity
- **IP Tracking**: Client fingerprinting and IP tracking

### 2. Security Metadata in Requests

All API requests now include security metadata:

- `X-Idempotency-Key`: Prevents duplicate operations
- `X-Nonce`: Prevents replay attacks
- `X-Timestamp`: Request timestamp validation
- `X-Signature`: HMAC signature for integrity (when available)
- `X-Client-Fingerprint`: Device fingerprinting
- `X-Session-Id`: Session tracking
- `X-Anomaly-Risk-Score`: Anomaly detection score

### 3. Security Status Monitoring

Security status is now available in the wallet context:

```typescript
import { useWallet } from '@/contexts/WalletContext';

const { securityStatus } = useWallet();

// securityStatus contains:
// - isSecure: boolean
// - securityScore: number (0-100)
// - recentEvents: SecurityEvent[]
// - rateLimitStatus: Rate limit info
// - warnings: string[]
// - recommendations: string[]
```

## Code Changes

### Updated Files

1. **`src/services/wallet/actionExecutor.ts`**
   - Integrated security middleware
   - Injects security metadata into saga context
   - Validates responses
   - Sanitizes errors

2. **`src/services/wallet/walletService.ts`**
   - Includes security headers in API requests
   - Passes security metadata through saga context
   - Includes HMAC signatures (when available)
   - Includes anomaly risk scores

3. **`src/contexts/WalletContext.tsx`**
   - Added security status monitoring
   - Provides security status in context
   - Security-aware error handling

4. **`src/pages/Credits.tsx`**
   - Security-aware error messages
   - Rate limit status display
   - Security warnings integration

5. **`src/services/wallet/securityMonitor.ts`** (NEW)
   - Security status monitoring
   - Security event aggregation
   - Rate limit status
   - Security recommendations

## Usage

### Basic Usage

No changes required! All wallet operations automatically use security features:

```typescript
import { loadWalletAction, claimCreditsAction } from '@/services/wallet/actions';

// These automatically include security validation
await loadWalletAction();
await claimCreditsAction();
```

### Security Status Monitoring

Monitor security status in components:

```typescript
import { useWallet } from '@/contexts/WalletContext';
import { SecurityMonitor } from '@/services/wallet/securityMonitor';

function MyComponent() {
  const { securityStatus } = useWallet();
  
  // Or get status for specific operation
  const claimSecurity = SecurityMonitor.getSecurityStatus('claim', userId);
  
  if (claimSecurity && !claimSecurity.isSecure) {
    console.warn('Security warnings:', claimSecurity.warnings);
  }
}
```

### Security Event Monitoring

Monitor security events:

```typescript
import { SecurityMonitor } from '@/services/wallet/securityMonitor';

// Get recent security events
const events = SecurityMonitor.getSecurityEvents(userId);

// Get events by type
const anomalies = SecurityMonitor.getSecurityEvents(userId, 'anomaly');
```

### Rate Limit Status

Check rate limit status:

```typescript
import { SecurityMonitor } from '@/services/wallet/securityMonitor';

// Check if rate limited
const isLimited = SecurityMonitor.isRateLimited('claim');

// Get rate limit status
const status = SecurityMonitor.getRateLimitStatus('claim');
if (status) {
  console.log(`Rate limit: ${status.used}/${status.limit}`);
  console.log(`Resets at: ${new Date(status.resetAt)}`);
}
```

## Security Features

### 1. Rate Limiting

**Default Limits**:
- Load: 10 requests/second
- Refresh: 5 requests/second
- Claim: 1 request/minute
- Transaction: 5 requests/second

**IP Rate Limits**:
- 100 requests/minute per IP

**Usage**:
```typescript
import { rateLimiter } from '@/services/wallet';

const allowed = rateLimiter.checkRateLimit('claim');
if (!allowed) {
  // Handle rate limit
}
```

### 2. Operation Locking

Prevents concurrent operations of the same type:

```typescript
import { operationLockManager } from '@/services/wallet';

const locked = operationLockManager.tryLock('claim', idempotencyKey);
if (!locked) {
  // Operation already in progress
}
```

### 3. Anomaly Detection

Behavioral analysis detects suspicious patterns:

```typescript
import { anomalyDetector } from '@/services/wallet';

const result = anomalyDetector.detectAnomaly(userId, 'claim', amount, metadata);
if (result.isAnomalous) {
  console.warn('Anomaly detected:', result.reasons);
  console.warn('Risk score:', result.riskScore);
}
```

### 4. Permission-Based Access Control

Role-based access control:

```typescript
import { PermissionChecker } from '@/services/wallet';

const permission = PermissionChecker.checkPermission('transaction', 'creator');
if (!permission.allowed) {
  throw new Error(permission.reason);
}
```

### 5. Security Event Correlation

Correlate security events for pattern detection:

```typescript
import { eventCorrelator } from '@/services/wallet';

// Events are automatically correlated
const events = eventCorrelator.getEvents(userId);
```

## Error Handling

### Security Errors

Security errors are automatically handled and logged:

```typescript
import { claimCreditsAction } from '@/services/wallet/actions';

try {
  const result = await claimCreditsAction();
  if (!result.success && result.error) {
    // Error is already sanitized
    console.error(result.error.message);
  }
} catch (error) {
  // Security errors are properly handled
}
```

### Rate Limit Errors

Rate limit errors include reset time:

```typescript
import { isRateLimitError } from '@/services/wallet/errorUtils';

if (isRateLimitError(error)) {
  // Error message includes cooldown information
  console.error(error.message);
}
```

## Configuration

### Rate Limits

Rate limits are configured in `src/services/wallet/security.ts`:

```typescript
const DEFAULT_RATE_LIMITS: Record<WalletOperation, RateLimitConfig> = {
  claim: {
    maxRequests: 1,
    windowMs: 60000, // 1 minute
    operation: 'claim',
  },
  // ...
};
```

### Anomaly Thresholds

Anomaly detection thresholds in `src/services/wallet/securityAdvanced.ts`:

```typescript
const ANOMALY_THRESHOLDS = {
  rapidOperations: 5, // Operations per second
  unusualAmount: 1000000, // Amount threshold
  unusualLocation: true,
  unusualTime: true,
};
```

### Session Timeout

Session timeout in `src/services/wallet/securityAdvanced.ts`:

```typescript
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
```

## Testing

### Test Security Features

```typescript
import { SecurityMonitor, rateLimiter } from '@/services/wallet';

// Test rate limiting
rateLimiter.reset('claim');
const allowed = rateLimiter.checkRateLimit('claim');
expect(allowed).toBe(true);

// Test security status
const status = SecurityMonitor.getSecurityStatus('claim');
expect(status.isSecure).toBe(true);
```

## Migration Checklist

- [x] Security middleware integrated into action executor
- [x] Security metadata included in API requests
- [x] Security status monitoring in wallet context
- [x] Security-aware error handling in components
- [x] Rate limit status display
- [x] Anomaly detection integrated
- [x] Permission-based access control
- [x] Security event correlation
- [x] Security headers validation
- [x] HMAC request signing
- [x] Session security
- [x] IP tracking and fingerprinting

## Backward Compatibility

✅ **Fully Backward Compatible**: All existing code continues to work without changes. Security features are applied automatically.

## Next Steps

1. **Monitor Security Events**: Review security events regularly
2. **Fine-tune Thresholds**: Adjust anomaly detection thresholds based on usage patterns
3. **External Logging**: Send security events to external logging services
4. **Security Audits**: Conduct regular security audits
5. **User Education**: Educate users about security features

## References

- [Security Hardening Documentation](./SECURITY_HARDENING.md)
- [Wallet Documentation](./README.md)
- [Migration Complete](./MIGRATION_COMPLETE.md)

## Conclusion

All wallet operations now use modern security features automatically. The migration is complete and fully backward compatible. No code changes are required to use the new security features - they're applied automatically to all wallet operations.

For questions or issues, please refer to the security documentation or contact the development team.

