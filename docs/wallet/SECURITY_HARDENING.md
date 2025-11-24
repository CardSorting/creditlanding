# Wallet Security Hardening

## Overview

This document describes the comprehensive security hardening implemented for the wallet system, following industry best practices and leading security standards.

## Security Features Implemented

### 1. Rate Limiting

**Purpose**: Prevent abuse and DoS attacks by limiting the number of requests per time window.

**Implementation**:
- Sliding window rate limiting algorithm
- Configurable limits per operation type:
  - Load: 10 requests/second
  - Refresh: 5 requests/second
  - Claim: 1 request/minute (prevents rapid-fire claims)
  - Transaction: 5 requests/second

**Location**: `src/services/wallet/security.ts` - `RateLimiter` class

**Usage**:
```typescript
import { rateLimiter } from '@/services/wallet';

// Check rate limit
const allowed = rateLimiter.checkRateLimit('claim');
if (!allowed) {
  throw new Error('Rate limit exceeded');
}

// Get current status
const status = rateLimiter.getStatus('claim');
console.log(`Used: ${status.used}/${status.limit}`);
```

### 2. Operation Locking

**Purpose**: Prevent race conditions and concurrent operations that could lead to double-spending or inconsistent state.

**Implementation**:
- Per-operation locks with timeout (30 seconds)
- Idempotency key support (same key can re-acquire lock)
- Automatic cleanup of expired locks

**Location**: `src/services/wallet/security.ts` - `OperationLockManager` class

**Features**:
- Prevents concurrent operations of the same type
- Automatic lock expiration to prevent deadlocks
- Idempotency key support for safe retries

### 3. Request Signing & Nonce Generation

**Purpose**: Prevent replay attacks by ensuring requests are unique and time-bound.

**Implementation**:
- Cryptographically secure nonce generation using `crypto.getRandomValues`
- Request timestamp validation (5-minute expiration)
- Idempotency key generation for safe retries

**Location**: `src/services/wallet/security.ts` - Nonce and metadata generation functions

**Usage**:
```typescript
import { generateNonce, generateIdempotencyKey, createSecureRequestMetadata } from '@/services/wallet';

// Generate nonce
const nonce = generateNonce();

// Generate idempotency key
const key = generateIdempotencyKey('claim', userId);

// Create secure metadata
const metadata = createSecureRequestMetadata('claim', userId);
// Returns: { nonce, timestamp, idempotencyKey }
```

### 4. Input Validation & Sanitization

**Purpose**: Prevent injection attacks and ensure data integrity.

**Implementation**:
- User ID validation (alphanumeric, hyphens, underscores only)
- Amount validation (positive numbers, max 1 billion)
- Operation type validation (whitelist approach)
- String sanitization (removes control characters, limits length)
- Request size validation (max 1MB)

**Location**: `src/services/wallet/security.ts` - `InputValidator` class

**Features**:
- All inputs validated before processing
- Sanitization prevents XSS and SQL injection patterns
- Request size limits prevent resource exhaustion

**Usage**:
```typescript
import { InputValidator } from '@/services/wallet';

// Validate user ID
const validation = InputValidator.validateUserId(userId);
if (!validation.valid) {
  throw new Error(validation.error);
}

// Validate amount
const amountValidation = InputValidator.validateAmount(amount);
if (!amountValidation.valid) {
  throw new Error(amountValidation.error);
}

// Sanitize string
const sanitized = InputValidator.sanitizeString(userInput, 1000);
```

### 5. Secure Error Handling

**Purpose**: Prevent information leakage through error messages.

**Implementation**:
- Error message sanitization
- Removes sensitive data (passwords, tokens, secrets, keys)
- Removes technical details (SQL queries, file paths, database errors)
- Generic error messages for security-related failures

**Location**: `src/services/wallet/security.ts` - `sanitizeErrorMessage` function

**Protected Information**:
- Authentication credentials
- Database details
- File system paths
- Internal implementation details

**Usage**:
```typescript
import { sanitizeErrorMessage } from '@/services/wallet';

try {
  // ... operation
} catch (error) {
  const safeMessage = sanitizeErrorMessage(error);
  // Safe to display to user
  showError(safeMessage);
}
```

### 6. Audit Logging

**Purpose**: Track all operations for security monitoring, compliance, and forensic analysis.

**Implementation**:
- Comprehensive audit log for all operations
- Records: operation type, user ID, success/failure, errors, metadata
- Keeps last 1000 entries in memory
- Extensible for external logging services

**Location**: `src/services/wallet/security.ts` - `AuditLogger` class

**Logged Information**:
- Timestamp
- Operation type
- User ID (if available)
- Success/failure status
- Error messages (sanitized)
- Operation metadata
- Idempotency keys
- Duration

**Usage**:
```typescript
import { auditLogger } from '@/services/wallet';

// Get recent logs
const logs = auditLogger.getRecentLogs(100);

// Get logs for specific operation
const claimLogs = auditLogger.getLogsForOperation('claim', 50);
```

### 7. Response Validation

**Purpose**: Detect tampered or malformed responses from the server.

**Implementation**:
- Validates response structure
- Checks required fields (balance, transactions)
- Validates data types
- Ensures data integrity

**Location**: `src/services/wallet/security.ts` - `validateWalletResponse` function

**Validation Checks**:
- Response is an object
- Balance is a valid number
- Transactions is an array
- Transaction structure is valid

### 8. Security Middleware

**Purpose**: Centralized security validation for all wallet operations.

**Implementation**:
- Comprehensive security checks before operation execution
- Validates operation type, user ID, rate limits, locks
- Creates secure request metadata
- Logs all operations

**Location**: `src/services/wallet/security.ts` - `SecurityMiddleware` class

**Security Checks**:
1. Operation type validation
2. User ID validation (if provided)
3. Rate limit check
4. Operation lock check
5. Secure metadata creation
6. Metadata validation

**Usage**:
```typescript
import { SecurityMiddleware } from '@/services/wallet';

// Validate operation
const result = await SecurityMiddleware.validateOperation('claim', userId);
if (!result.allowed) {
  throw result.error;
}

// Use security context
const { context } = result;
// context contains: operation, userId, metadata, startTime

// After operation completes
SecurityMiddleware.logOperation(context, true); // or false for failure
SecurityMiddleware.releaseOperation('claim');
```

### 9. Integration with Wallet Actions

**Purpose**: Automatically apply security hardening to all wallet operations.

**Implementation**:
- Security validation integrated into action executor
- All operations go through security middleware
- Security metadata automatically injected into requests
- Response validation on all responses
- Secure error handling throughout

**Location**: `src/services/wallet/actionExecutor.ts`

**Automatic Features**:
- Rate limiting enforced
- Operation locking enforced
- Idempotency keys generated
- Request metadata added
- Response validation performed
- Errors sanitized
- Operations logged

## Configuration

### Rate Limits

Default rate limits can be configured:

```typescript
import { DEFAULT_RATE_LIMITS } from '@/services/wallet';

// Modify rate limits (in development/testing only)
DEFAULT_RATE_LIMITS.claim = {
  maxRequests: 2,
  windowMs: 60000, // 1 minute
  operation: 'claim',
};
```

### Security Constants

```typescript
import {
  REQUEST_EXPIRATION_MS,        // 5 minutes
  OPERATION_LOCK_TIMEOUT_MS,     // 30 seconds
  MAX_REQUEST_SIZE_BYTES,        // 1MB
} from '@/services/wallet';
```

## Security Best Practices

### 1. Defense in Depth

Multiple layers of security:
- Input validation
- Rate limiting
- Operation locking
- Request signing
- Response validation
- Error sanitization
- Audit logging

### 2. Fail Secure

- Operations fail securely when security checks fail
- Errors don't leak sensitive information
- Rate-limited requests return appropriate errors

### 3. Least Privilege

- Operations are locked per type
- Rate limits apply per operation
- User ID validation ensures proper authorization

### 4. Secure by Default

- Security is enabled by default
- All operations go through security middleware
- Cannot be bypassed without explicit `skipSecurity` flag (internal use only)

### 5. Comprehensive Logging

- All operations logged
- Security failures logged
- Audit trail maintained
- Extensible for external logging

## Threat Mitigation

### Replay Attacks
- **Mitigated by**: Nonces, timestamps, idempotency keys
- **Prevention**: Requests expire after 5 minutes, nonces are unique

### Rate Limiting Bypass
- **Mitigated by**: Sliding window rate limiting
- **Prevention**: Per-operation limits, automatic tracking

### Race Conditions
- **Mitigated by**: Operation locking
- **Prevention**: Locks prevent concurrent operations

### Information Leakage
- **Mitigated by**: Error sanitization
- **Prevention**: Sensitive data removed from error messages

### Injection Attacks
- **Mitigated by**: Input validation and sanitization
- **Prevention**: All inputs validated, strings sanitized

### Tampered Responses
- **Mitigated by**: Response validation
- **Prevention**: Structure and data type validation

### Double-Spending
- **Mitigated by**: Operation locking and idempotency keys
- **Prevention**: Locks prevent concurrent operations, idempotency prevents duplicates

## Testing Security

### Testing Rate Limits

```typescript
import { rateLimiter } from '@/services/wallet';

// Reset for testing
rateLimiter.reset('claim');

// Test rate limit
for (let i = 0; i < 5; i++) {
  const allowed = rateLimiter.checkRateLimit('claim');
  console.log(`Request ${i}: ${allowed}`);
}
```

### Testing Operation Locks

```typescript
import { operationLockManager } from '@/services/wallet';

// Try to acquire lock
const locked1 = operationLockManager.tryLock('claim', 'key1');
console.log('Lock 1:', locked1); // true

const locked2 = operationLockManager.tryLock('claim', 'key2');
console.log('Lock 2:', locked2); // false (already locked)

// Same key can re-acquire
const locked3 = operationLockManager.tryLock('claim', 'key1');
console.log('Lock 3:', locked3); // true

// Release lock
operationLockManager.release('claim');
```

### Testing Input Validation

```typescript
import { InputValidator } from '@/services/wallet';

// Test user ID validation
const valid = InputValidator.validateUserId('user_123');
console.log(valid); // { valid: true, sanitized: 'user_123' }

const invalid = InputValidator.validateUserId('user@123');
console.log(invalid); // { valid: false, error: 'User ID contains invalid characters' }

// Test amount validation
const amountValid = InputValidator.validateAmount(100.50);
console.log(amountValid); // { valid: true, sanitized: 100.5 }

const amountInvalid = InputValidator.validateAmount(-10);
console.log(amountInvalid); // { valid: false, error: 'Amount must be greater than zero' }
```

## Monitoring & Observability

### Audit Logs

All operations are logged for monitoring:

```typescript
import { auditLogger } from '@/services/wallet';

// Get recent logs
const logs = auditLogger.getRecentLogs(100);

// Filter by operation
const claimLogs = auditLogger.getLogsForOperation('claim', 50);

// Check for failures
const failures = logs.filter(log => !log.success);
```

### Security Metrics

Monitor rate limit status:

```typescript
import { rateLimiter } from '@/services/wallet';

const status = rateLimiter.getStatus('claim');
console.log(`Rate limit: ${status.used}/${status.limit}`);
console.log(`Resets at: ${new Date(status.resetAt)}`);
```

## Migration Notes

### Existing Code

Existing wallet code continues to work without changes. Security hardening is applied automatically through the action executor.

### Disabling Security (Not Recommended)

Security can be disabled for specific operations (internal use only):

```typescript
const result = await loadWalletAction({
  skipSecurity: true, // Only for internal operations
});
```

**Warning**: Only disable security for internal operations where you understand the security implications.

## Future Enhancements

Potential future security enhancements:

1. **Request Signing**: HMAC-based request signing for additional security
2. **JWT Validation**: Client-side JWT validation for user authentication
3. **CSP Headers**: Content Security Policy headers for XSS prevention
4. **HTTPS Enforcement**: Ensure all requests use HTTPS
5. **IP Rate Limiting**: Per-IP rate limiting in addition to per-operation
6. **Machine Learning**: Anomaly detection for suspicious patterns
7. **2FA Integration**: Two-factor authentication for sensitive operations

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [CWE Top 25](https://cwe.mitre.org/top25/)

## Advanced Security Features

### 1. HMAC Request Signing

**Purpose**: Cryptographic integrity for requests to prevent tampering.

**Implementation**:
- SHA-256 HMAC signatures for all requests
- Request integrity validation
- Prevents request tampering in transit

**Location**: `src/services/wallet/securityAdvanced.ts`

**Usage**:
```typescript
import { generateHMACSignature, verifyHMACSignature } from '@/services/wallet';

// Generate signature
const signature = await generateHMACSignature('POST', '/api/wallet', body, timestamp, nonce);

// Verify signature
const isValid = await verifyHMACSignature(signature, 'POST', '/api/wallet', body, timestamp, nonce);
```

### 2. IP Tracking & Rate Limiting

**Purpose**: Per-IP rate limiting to prevent abuse from specific IPs.

**Implementation**:
- Per-IP request tracking
- IP-based rate limiting (100 requests/minute)
- Client fingerprinting for device tracking

**Location**: `src/services/wallet/securityAdvanced.ts`

**Features**:
- Tracks requests per IP address
- Limits requests per IP per time window
- Generates client fingerprints for tracking
- Detects IP changes (security alert)

**Usage**:
```typescript
import { ipRateLimiter, generateClientFingerprint } from '@/services/wallet';

// Get client fingerprint
const fingerprint = generateClientFingerprint();

// Check IP rate limit
const allowed = ipRateLimiter.checkIPRateLimit('192.168.1.1');
if (!allowed) {
  throw new Error('IP rate limit exceeded');
}
```

### 3. Session Security

**Purpose**: Secure session management with timeout and validation.

**Implementation**:
- Session creation with IP and fingerprint binding
- Session timeout (30 minutes)
- Session validation on each request
- Detects session hijacking attempts

**Location**: `src/services/wallet/securityAdvanced.ts`

**Features**:
- Sessions timeout after inactivity
- IP and fingerprint binding
- Session validation on each request
- Automatic cleanup of expired sessions

**Usage**:
```typescript
import { sessionManager } from '@/services/wallet';

// Create session
const sessionId = sessionManager.createSession(userId, token, ip, fingerprint);

// Validate session
const isValid = sessionManager.validateSession(sessionId, ip, fingerprint);
if (!isValid) {
  throw new Error('Session invalid');
}
```

### 4. Anomaly Detection

**Purpose**: Behavioral analysis to detect suspicious patterns.

**Implementation**:
- Rapid operation detection
- Unusual amount detection
- Off-hours operation detection
- Risk score calculation

**Location**: `src/services/wallet/securityAdvanced.ts`

**Detection Patterns**:
- Rapid operations (5+ per second)
- Unusual amounts (> 1M)
- Off-hours operations (6 AM - 11 PM)
- Operation frequency analysis

**Usage**:
```typescript
import { anomalyDetector } from '@/services/wallet';

// Detect anomaly
const result = anomalyDetector.detectAnomaly(userId, 'claim', 1000, metadata);
if (result.isAnomalous) {
  console.warn('Anomaly detected:', result.reasons);
  console.warn('Risk score:', result.riskScore);
}
```

### 5. Permission-Based Access Control

**Purpose**: Role-based access control (RBAC) for wallet operations.

**Implementation**:
- Role-based permissions
- Operation-level access control
- Authentication requirements

**Location**: `src/services/wallet/securityAdvanced.ts`

**Permission Levels**:
- Admin: Full access to all operations
- Creator: Access to load, refresh, claim operations
- User: Access to load, refresh, claim operations
- Transaction: Admin and Creator only

**Usage**:
```typescript
import { PermissionChecker } from '@/services/wallet';

// Check permission
const permission = PermissionChecker.checkPermission('transaction', 'creator');
if (!permission.allowed) {
  throw new Error(permission.reason);
}
```

### 6. Security Headers Validation

**Purpose**: Ensure proper security headers are present.

**Implementation**:
- Validates required security headers
- Provides recommendations for missing headers

**Location**: `src/services/wallet/securityAdvanced.ts`

**Required Headers**:
- `X-Content-Type-Options`
- `X-Frame-Options`
- `X-XSS-Protection`

**Recommended Headers**:
- `Strict-Transport-Security`
- `Content-Security-Policy`
- `Referrer-Policy`

**Usage**:
```typescript
import { validateSecurityHeaders } from '@/services/wallet';

const validation = validateSecurityHeaders(headers);
if (!validation.valid) {
  console.warn('Missing security headers:', validation.missing);
  console.warn('Recommendations:', validation.recommendations);
}
```

### 7. Security Event Correlation

**Purpose**: Correlate multiple security events to detect patterns.

**Implementation**:
- Event aggregation
- Pattern detection
- Security alert generation

**Location**: `src/services/wallet/securityAdvanced.ts`

**Event Types**:
- Rate limit violations
- Anomalies
- Permission denials
- Invalid sessions
- Suspicious activity

**Detection Patterns**:
- Multiple rate limit violations from same user
- Multiple anomalies from same user
- Rapid security events

**Usage**:
```typescript
import { eventCorrelator } from '@/services/wallet';

// Get correlated events
const events = eventCorrelator.getEvents(userId, 'anomaly');
console.log('Security events:', events);
```

## Security Architecture

### Multi-Layer Defense

1. **Input Layer**: Validation and sanitization
2. **Rate Limiting Layer**: Per-operation and per-IP limits
3. **Authentication Layer**: Token validation and session management
4. **Authorization Layer**: Permission-based access control
5. **Integrity Layer**: HMAC request signing
6. **Detection Layer**: Anomaly detection and behavioral analysis
7. **Monitoring Layer**: Audit logging and event correlation
8. **Response Layer**: Response validation and error sanitization

### Zero-Trust Architecture

- Every request is validated
- No implicit trust
- Continuous verification
- Context-aware security

### Adaptive Security

- Risk-based decisions
- Dynamic thresholds
- Behavioral analysis
- Continuous learning

## Threat Mitigation Matrix

| Threat | Mitigation | Feature |
|--------|-----------|---------|
| Replay Attacks | Nonces, timestamps, HMAC | Request Signing |
| Rate Limiting Bypass | Per-IP and per-operation limits | IP Tracking, Rate Limiting |
| Session Hijacking | IP/fingerprint binding, timeouts | Session Security |
| Account Takeover | Anomaly detection, event correlation | Anomaly Detection |
| Privilege Escalation | Role-based access control | Permission System |
| Request Tampering | HMAC signatures | Request Signing |
| Behavioral Attacks | Pattern detection | Event Correlation |
| Brute Force | Rate limiting, anomaly detection | Multi-layer Protection |

## Configuration

### Advanced Security Constants

```typescript
import {
  IP_RATE_LIMIT_CONFIG,      // IP rate limit: 100 req/min
  SESSION_TIMEOUT_MS,         // Session timeout: 30 minutes
  ANOMALY_THRESHOLDS,         // Anomaly detection thresholds
  EVENT_CORRELATION_WINDOW_MS, // Event correlation: 5 minutes
} from '@/services/wallet';
```

## Monitoring & Observability

### Security Events

All security events are logged and correlated:

```typescript
import { eventCorrelator } from '@/services/wallet';

// Get recent security events
const events = eventCorrelator.getEvents();

// Get events for specific user
const userEvents = eventCorrelator.getEvents(userId);

// Get events by type
const anomalies = eventCorrelator.getEvents(undefined, 'anomaly');
```

### Anomaly Detection

Monitor anomaly detection results:

```typescript
import { anomalyDetector } from '@/services/wallet';

// Reset pattern for testing
anomalyDetector.resetPattern(userId);

// Pattern is automatically tracked during operations
```

## Best Practices

### 1. Enable All Security Features

All security features are enabled by default. Only disable for specific internal operations with caution.

### 2. Monitor Security Events

Regularly review security events and correlations to identify patterns.

### 3. Adjust Thresholds

Fine-tune anomaly detection thresholds based on your application's usage patterns.

### 4. Implement External Logging

Send security events to external logging services (Datadog, CloudWatch, etc.) for analysis.

### 5. Regular Security Audits

Conduct regular security audits and penetration testing.

## References

- [NIST Zero Trust Architecture](https://www.nist.gov/publications/zero-trust-architecture)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)

## Conclusion

The wallet security hardening implements multiple layers of defense following industry best practices. All operations are automatically protected through the security middleware, ensuring a secure and robust wallet implementation.

**Advanced security features include**:
- HMAC request signing for cryptographic integrity
- IP tracking and per-IP rate limiting
- Session security with timeout and validation
- Anomaly detection for behavioral analysis
- Permission-based access control (RBAC)
- Security headers validation
- Security event correlation
- Device fingerprinting

These features work together to provide comprehensive protection against a wide range of threats, following zero-trust principles and adaptive security practices.

For questions or issues, please refer to the main wallet documentation or contact the development team.

