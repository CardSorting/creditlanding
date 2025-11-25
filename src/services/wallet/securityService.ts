/**
 * Wallet Security Service
 * 
 * SINGLE SOURCE OF TRUTH for all wallet security operations.
 * 
 * This service provides a centralized, unified API for all security features.
 * All security logic is consolidated here for maximum maintainability and clarity.
 * 
 * Usage:
 * ```typescript
 * import { SecurityService } from '@/services/wallet';
 * 
 * // Validate operation (includes all security checks)
 * const validation = await SecurityService.validateOperation('claim', { userId, amount });
 * if (!validation.allowed) {
 *   throw validation.error;
 * }
 * 
 * // Get security headers for API request
 * const headers = SecurityService.getSecurityHeaders(validation.context);
 * 
 * // After operation completes
 * SecurityService.logOperationCompletion(validation.context, true);
 * SecurityService.releaseOperation('claim');
 * ```
 * 
 * Security Features Included:
 * - Rate limiting (per-operation and per-IP)
 * - Operation locking (prevents concurrent operations)
 * - Input validation and sanitization
 * - Permission-based access control (RBAC)
 * - Anomaly detection (behavioral analysis)
 * - Session security (validation and timeout)
 * - HMAC request signing (cryptographic integrity)
 * - IP tracking and device fingerprinting
 * - Security event correlation
 * - Comprehensive audit logging
 * - Response validation
 * - Error sanitization
 * 
 * Industry Best Practices:
 * - Single responsibility (security orchestration)
 * - DRY (no repeated security logic)
 * - Clear, simple API
 * - Minimal boilerplate
 * - Easy to understand and maintain
 * - Single source of truth
 */

import type { WalletOperation } from './types';
import { WalletError, WalletErrorFactory } from './errors';
import { getCurrentUser, getUserRole } from '../../utils/auth';

// ============================================
// Internal Security Implementations
// ============================================
// These are private implementation details. Use SecurityService methods instead.

import {
  rateLimiter,
  operationLockManager,
  auditLogger,
  InputValidator,
  generateNonce,
  generateIdempotencyKey,
  createSecureRequestMetadata,
  validateRequestMetadata,
  sanitizeErrorMessage,
  validateWalletResponse,
} from './security';

import {
  generateHMACSignature,
  generateClientFingerprint,
  ipRateLimiter,
  sessionManager,
  anomalyDetector,
  eventCorrelator,
  PermissionChecker,
  type UserRole,
  type AnomalyDetectionResult,
  type SecurityEvent,
} from './securityAdvanced';

// ============================================
// Public Types
// ============================================

/**
 * Complete security context for an operation
 * Contains all security-related data needed for the operation
 */
export interface OperationSecurityContext {
  /** Operation type */
  operation: WalletOperation;
  
  /** User ID (if authenticated) */
  userId?: string;
  
  /** User role (if authenticated) */
  userRole?: UserRole | null;
  
  /** Request metadata (nonce, timestamp, idempotency key, signature) */
  metadata: {
    nonce: string;
    timestamp: number;
    idempotencyKey: string;
    signature?: string;
  };
  
  /** Client IP address (if available) */
  ip?: string;
  
  /** Client fingerprint */
  fingerprint?: string;
  
  /** Session ID (if available) */
  sessionId?: string;
  
  /** Anomaly detection result (if any) */
  anomalyResult?: AnomalyDetectionResult;
  
  /** Operation start time */
  startTime: number;
}

/**
 * Security validation result
 */
export interface SecurityValidationResult {
  /** Whether operation is allowed */
  allowed: boolean;
  
  /** Error (if not allowed) */
  error?: WalletError;
  
  /** Security context (if allowed) */
  context?: OperationSecurityContext;
}

/**
 * Security status for monitoring
 */
export interface SecurityStatus {
  /** Whether operation is secure */
  isSecure: boolean;
  
  /** Security score (0-100, higher is better) */
  securityScore: number;
  
  /** Recent security events */
  recentEvents: SecurityEvent[];
  
  /** Rate limit status */
  rateLimitStatus?: {
    used: number;
    limit: number;
    windowMs: number;
    resetAt: number;
  };
  
  /** Security warnings */
  warnings: string[];
  
  /** Security recommendations */
  recommendations: string[];
}

// ============================================
// Centralized Security Service
// ============================================

/**
 * Centralized Security Service
 * 
 * Single source of truth for all wallet security operations.
 * All security features are accessed through this service.
 */
export class SecurityService {
  /**
   * Validate and prepare security context for an operation
   * 
   * This is the main entry point for all security validation.
   * It performs all security checks in one place:
   * - Operation type validation
   * - Permission checking
   * - Input validation
   * - Rate limiting (per-operation and per-IP)
   * - Operation locking
   * - Anomaly detection
   * - Session management
   * - HMAC signature generation
   * 
   * @param operation - Operation type to validate
   * @param options - Validation options
   * @returns Security validation result with context if allowed
   * 
   * @example
   * ```typescript
   * const validation = await SecurityService.validateOperation('claim', {
   *   userId: 'user123',
   *   amount: 100,
   * });
   * 
   * if (!validation.allowed) {
   *   throw validation.error;
   * }
   * 
   * const { context } = validation;
   * ```
   */
  static async validateOperation(
    operation: WalletOperation,
    options: {
      userId?: string;
      idempotencyKey?: string;
      amount?: number;
    } = {}
  ): Promise<SecurityValidationResult> {
    const { userId: providedUserId, idempotencyKey, amount } = options;
    const startTime = Date.now();

    try {
      // 1. Validate operation type
      const operationValidation = InputValidator.validateOperation(operation);
      if (!operationValidation.valid) {
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error(operationValidation.error || 'Invalid operation'),
            { operation }
          ),
          operation,
          providedUserId,
          startTime,
          { type: 'permission_denied', severity: 'medium' }
        );
      }

      // 2. Get user info
      let userId = providedUserId;
      let userRole: UserRole | null = null;
      
      try {
        if (!userId) {
          const user = await getCurrentUser();
          userId = user?.id;
        }
        userRole = await getUserRole();
      } catch (error) {
        // User info retrieval failed, continue without it
        console.warn('Failed to get user info:', error);
      }

      // 3. Check permissions
      if (userRole !== null) {
        const permissionCheck = PermissionChecker.checkPermission(operation, userRole);
        if (!permissionCheck.allowed) {
          return this.createErrorResult(
            WalletErrorFactory.createUnknownError(
              new Error(permissionCheck.reason || 'Permission denied'),
              { operation, userId, role: userRole }
            ),
            operation,
            userId,
            startTime,
            { type: 'permission_denied', severity: 'high' }
          );
        }
      }

      // 4. Validate user ID if provided
      if (userId) {
        const userIdValidation = InputValidator.validateUserId(userId);
        if (!userIdValidation.valid) {
          return this.createErrorResult(
            WalletErrorFactory.createUnknownError(
              new Error(userIdValidation.error || 'Invalid user ID'),
              { operation, userId }
            ),
            operation,
            userId,
            startTime
          );
        }
        userId = userIdValidation.sanitized;
      }

      // 5. Get client info
      const ipRaw = this.getClientIP();
      const ip: string | undefined = ipRaw ?? undefined;
      const fingerprintRaw = generateClientFingerprint();
      const fingerprint: string | undefined = fingerprintRaw ?? undefined;

      // 6. Check IP rate limit
      if (ip && !ipRateLimiter.checkIPRateLimit(ip)) {
        const status = ipRateLimiter.getStatus(ip);
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error(`IP rate limit exceeded for ${operation} operation`),
            { operation, ipRateLimitStatus: status }
          ),
          operation,
          userId,
          startTime,
          { type: 'rate_limit', severity: 'medium', metadata: { ip, rateLimitStatus: status } }
        );
      }

      // 7. Check operation rate limit
      if (!rateLimiter.checkRateLimit(operation)) {
        const status = rateLimiter.getStatus(operation);
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error(`Rate limit exceeded for ${operation} operation`),
            { operation, rateLimitStatus: status }
          ),
          operation,
          userId,
          startTime,
          { type: 'rate_limit', severity: 'medium', metadata: { rateLimitStatus: status } }
        );
      }

      // 8. Check operation lock
      const lockIdempotencyKey = idempotencyKey || generateIdempotencyKey(operation, userId);
      if (!operationLockManager.tryLock(operation, lockIdempotencyKey)) {
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error(`Operation ${operation} is already in progress`),
            { operation }
          ),
          operation,
          userId,
          startTime,
          { type: 'suspicious_activity', severity: 'medium' }
        );
      }

      // 9. Create secure request metadata
      const metadata = createSecureRequestMetadata(operation, userId);
      if (idempotencyKey) {
        metadata.idempotencyKey = idempotencyKey;
      }

      // 10. Validate metadata
      const metadataValidation = validateRequestMetadata(metadata);
      if (!metadataValidation.valid) {
        operationLockManager.release(operation);
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error(metadataValidation.error || 'Invalid request metadata'),
            { operation, metadata }
          ),
          operation,
          userId,
          startTime
        );
      }

      // 11. Anomaly detection
      const anomalyResult = anomalyDetector.detectAnomaly(userId, operation, amount, {
        ip,
        fingerprint,
        timestamp: metadata.timestamp,
      });

      if (anomalyResult.isAnomalous && anomalyResult.riskScore >= 50) {
        operationLockManager.release(operation);
        this.logSecurityEvent({
          type: 'anomaly',
          severity: anomalyResult.riskScore >= 70 ? 'high' : 'medium',
          operation,
          userId,
          metadata: { anomalyResult },
        });
        return this.createErrorResult(
          WalletErrorFactory.createUnknownError(
            new Error('Anomalous activity detected. Operation denied for security reasons.'),
            { operation, anomalyResult }
          ),
          operation,
          userId,
          startTime,
          { type: 'anomaly', severity: 'high', metadata: { anomalyResult } }
        );
      }

      // 12. Generate HMAC signature (if available)
      try {
        const hmacSignature = await generateHMACSignature(
          'POST',
          `/api/v1/marketplace/seller/wallet`,
          JSON.stringify({ operation, userId, amount }),
          metadata.timestamp,
          metadata.nonce
        );
        metadata.signature = hmacSignature;
      } catch (error) {
        // HMAC signing failed, continue without it
        console.warn('HMAC signing not available:', error);
      }

      // 13. Session management
      let sessionId: string | undefined;
      if (userId) {
        try {
          const createdSessionId = sessionManager.createSession(userId, userId, ip, fingerprint);
          sessionId = createdSessionId ?? undefined;
          const sessionValid = sessionManager.validateSession(sessionId ?? '', ip, fingerprint);
          if (!sessionValid) {
            operationLockManager.release(operation);
            return this.createErrorResult(
              WalletErrorFactory.createUnknownError(
                new Error('Session validation failed'),
                { operation, userId }
              ),
              operation,
              userId,
              startTime,
              { type: 'invalid_session', severity: 'high', metadata: { ip, fingerprint } }
            );
          }
        } catch (error) {
          // Session management failed, continue without it
          console.warn('Session management not available:', error);
        }
      }

      // 14. Create security context
      const context: OperationSecurityContext = {
        operation,
        userId,
        userRole,
        metadata,
        ip,
        fingerprint,
        sessionId,
        anomalyResult,
        startTime,
      };

      // Log successful validation
      auditLogger.log({
        timestamp: Date.now(),
        operation,
        userId,
        success: true,
        idempotencyKey: metadata.idempotencyKey,
        metadata: { ip, fingerprint, userRole, anomalyResult },
        durationMs: Date.now() - startTime,
      });

      return { allowed: true, context };
    } catch (error: unknown) {
      const walletError = error instanceof WalletError
        ? error
        : WalletErrorFactory.createUnknownError(error as Error, { operation });

      this.logSecurityEvent({
        type: 'suspicious_activity',
        severity: 'high',
        operation,
        userId: providedUserId,
        metadata: { error: walletError.message },
      });

      auditLogger.log({
        timestamp: Date.now(),
        operation,
        userId: providedUserId,
        success: false,
        error: walletError.message,
        durationMs: Date.now() - startTime,
      });

      return this.createErrorResult(walletError, operation, providedUserId, startTime);
    }
  }

  /**
   * Get security headers for API requests
   * 
   * Centralized method to generate all security headers needed for API requests.
   * 
   * @param context - Security context from validateOperation()
   * @returns Object with all security headers
   * 
   * @example
   * ```typescript
   * const validation = await SecurityService.validateOperation('claim');
   * if (!validation.allowed || !validation.context) {
   *   throw validation.error;
   * }
   * 
   * const headers = SecurityService.getSecurityHeaders(validation.context);
   * // Returns: {
   * //   'X-Idempotency-Key': '...',
   * //   'X-Nonce': '...',
   * //   'X-Timestamp': '...',
   * //   'X-Signature': '...',
   * //   'X-Client-Fingerprint': '...',
   * //   'X-Session-Id': '...',
   * //   'X-Anomaly-Risk-Score': '...'
   * // }
   * ```
   */
  static getSecurityHeaders(context: OperationSecurityContext): Record<string, string> {
    const headers: Record<string, string> = {};

    // Include security metadata
    if (context.metadata.idempotencyKey) {
      headers['X-Idempotency-Key'] = context.metadata.idempotencyKey;
    }
    if (context.metadata.nonce) {
      headers['X-Nonce'] = context.metadata.nonce;
    }
    if (context.metadata.timestamp) {
      headers['X-Timestamp'] = context.metadata.timestamp.toString();
    }
    if (context.metadata.signature) {
      headers['X-Signature'] = context.metadata.signature;
    }

    // Include client info
    if (context.fingerprint) {
      headers['X-Client-Fingerprint'] = context.fingerprint;
    }
    if (context.sessionId) {
      headers['X-Session-Id'] = context.sessionId;
    }

    // Include anomaly risk score
    if (context.anomalyResult?.riskScore !== undefined) {
      headers['X-Anomaly-Risk-Score'] = context.anomalyResult.riskScore.toString();
    }

    return headers;
  }

  /**
   * Release security resources after operation
   * 
   * Releases the operation lock so the operation can be executed again.
   * 
   * @param operation - Operation type to release
   * 
   * @example
   * ```typescript
   * try {
   *   // ... perform operation
   * } finally {
   *   SecurityService.releaseOperation('claim');
   * }
   * ```
   */
  static releaseOperation(operation: WalletOperation): void {
    operationLockManager.release(operation);
  }

  /**
   * Log operation completion
   * 
   * Logs the completion of an operation for audit and security monitoring.
   * 
   * @param context - Security context from validateOperation()
   * @param success - Whether operation succeeded
   * @param error - Error (if failed)
   * 
   * @example
   * ```typescript
   * const validation = await SecurityService.validateOperation('claim');
   * try {
   *   // ... perform operation
   *   SecurityService.logOperationCompletion(validation.context, true);
   * } catch (error) {
   *   SecurityService.logOperationCompletion(validation.context, false, error);
   * } finally {
   *   SecurityService.releaseOperation('claim');
   * }
   * ```
   */
  static logOperationCompletion(
    context: OperationSecurityContext,
    success: boolean,
    error?: WalletError
  ): void {
    const durationMs = Date.now() - context.startTime;

    auditLogger.log({
      timestamp: Date.now(),
      operation: context.operation,
      userId: context.userId,
      success,
      error: error?.message,
      metadata: {
        ...context.metadata,
        durationMs,
        anomalyResult: context.anomalyResult,
      },
      idempotencyKey: context.metadata.idempotencyKey,
      durationMs,
    });

    // Log security event if failed
    if (!success) {
      this.logSecurityEvent({
        type: 'suspicious_activity',
        severity: error?.statusCode === 429 ? 'medium' : 'high',
        operation: context.operation,
        userId: context.userId,
        metadata: { error: error?.message, durationMs },
      });
    }
  }

  /**
   * Get security status for monitoring
   * 
   * Provides security status information for monitoring and alerts.
   * 
   * @param operation - Operation type to check
   * @param userId - User ID (optional)
   * @returns Security status with warnings and recommendations
   * 
   * @example
   * ```typescript
   * const status = SecurityService.getSecurityStatus('claim', userId);
   * 
   * if (!status.isSecure) {
   *   console.warn('Security warnings:', status.warnings);
   *   console.warn('Recommendations:', status.recommendations);
   * }
   * 
   * // Check rate limit
   * if (status.rateLimitStatus) {
   *   console.log(`Rate limit: ${status.rateLimitStatus.used}/${status.rateLimitStatus.limit}`);
   * }
   * ```
   */
  static getSecurityStatus(operation: WalletOperation, userId?: string): SecurityStatus {
    const status: SecurityStatus = {
      isSecure: true,
      securityScore: 100,
      recentEvents: [],
      warnings: [],
      recommendations: [],
    };

    // Get recent security events
    const recentEvents = eventCorrelator.getEvents(userId).slice(-10);
    status.recentEvents = recentEvents;

    // Check for security issues
    const highSeverityEvents = recentEvents.filter(
      e => e.severity === 'high' || e.severity === 'critical'
    );
    if (highSeverityEvents.length > 0) {
      status.isSecure = false;
      status.securityScore -= highSeverityEvents.length * 10;
      status.warnings.push(
        `${highSeverityEvents.length} high-severity security event(s) detected`
      );
    }

    // Check rate limit status
    try {
      const rateLimitStatus = rateLimiter.getStatus(operation);
      status.rateLimitStatus = rateLimitStatus;

      const usagePercentage = (rateLimitStatus.used / rateLimitStatus.limit) * 100;
      if (usagePercentage > 80) {
        status.securityScore -= 10;
        status.warnings.push(
          `Rate limit nearly exceeded: ${rateLimitStatus.used}/${rateLimitStatus.limit}`
        );
      }
    } catch (_error) {
      // Rate limiter may not be available
    }

    // Check for multiple recent events
    const recentEventCount = recentEvents.filter(
      e => Date.now() - e.timestamp < 60000 // Last minute
    ).length;
    if (recentEventCount >= 5) {
      status.isSecure = false;
      status.securityScore -= 20;
      status.warnings.push(
        `Multiple security events detected in the last minute: ${recentEventCount}`
      );
    }

    // Provide recommendations
    if (status.securityScore < 70) {
      status.recommendations.push(
        'Security status is degraded. Consider reviewing recent activity.'
      );
    }

    if (highSeverityEvents.length > 0) {
      status.recommendations.push(
        'High-severity events detected. Please review security logs.'
      );
    }

    // Ensure score is within bounds
    status.securityScore = Math.max(0, Math.min(100, status.securityScore));

    return status;
  }

  /**
   * Validate wallet response structure
   * 
   * Validates that the response from the API has the expected structure.
   * 
   * @param data - Response data to validate
   * @returns Validation result
   * 
   * @example
   * ```typescript
   * const response = await fetch('/api/wallet');
   * const data = await response.json();
   * 
   * const validation = SecurityService.validateResponse(data);
   * if (!validation.valid) {
   *   throw new Error(validation.error);
   * }
   * ```
   */
  static validateResponse(data: unknown): { valid: boolean; error?: string } {
    return validateWalletResponse(data);
  }

  /**
   * Sanitize error message
   * 
   * Removes sensitive information from error messages to prevent information leakage.
   * 
   * @param error - Error to sanitize
   * @returns Sanitized error message
   * 
   * @example
   * ```typescript
   * try {
   *   // ... operation
   * } catch (error) {
   *   const safeMessage = SecurityService.sanitizeError(error);
   *   showError(safeMessage); // Safe to display to user
   * }
   * ```
   */
  static sanitizeError(error: Error | WalletError): string {
    return sanitizeErrorMessage(error);
  }

  // ============================================
  // Private Helpers
  // ============================================

  /**
   * Create error result with logging
   */
  private static createErrorResult(
    error: WalletError,
    operation: WalletOperation,
    userId: string | undefined,
    startTime: number,
    event?: Partial<SecurityEvent>
  ): SecurityValidationResult {
    if (event) {
      this.logSecurityEvent({
        type: event.type || 'suspicious_activity',
        severity: event.severity || 'high',
        operation,
        userId,
        metadata: event.metadata,
      });
    }

    auditLogger.log({
      timestamp: Date.now(),
      operation,
      userId,
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
    });

    return { allowed: false, error };
  }

  /**
   * Log security event
   */
  private static logSecurityEvent(event: Partial<SecurityEvent>): void {
    const securityEvent: SecurityEvent = {
      id: generateNonce(),
      timestamp: Date.now(),
      type: event.type || 'suspicious_activity',
      severity: event.severity || 'medium',
      operation: (event.operation as WalletOperation) || ('unknown' as WalletOperation),
      userId: event.userId,
      metadata: event.metadata,
    };

    eventCorrelator.addEvent(securityEvent);
  }

  /**
   * Get client IP address
   * 
   * Note: In browser environments, JavaScript cannot directly access the client's IP address
   * for security reasons. IP addresses should be obtained server-side from headers like:
   * - X-Forwarded-For
   * - X-Real-IP
   * - CF-Connecting-IP (Cloudflare)
   * 
   * This function returns null to indicate IP should be provided by the server.
   * For client-side tracking, use generateClientFingerprint() instead.
   * 
   * @returns null - IP should be provided server-side
   */
  private static getClientIP(): string | null {
    // Browser security prevents direct IP access
    // Server should extract IP from request headers and include in API responses
    return null;
  }
}

// ============================================
// Type Exports
// ============================================

// Types are already exported above (OperationSecurityContext, SecurityValidationResult, SecurityStatus)
// SecurityService is already exported as a class above
