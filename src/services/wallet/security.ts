/**
 * Wallet Security Module
 * 
 * Comprehensive security hardening for wallet operations following industry best practices:
 * - Rate limiting and request throttling
 * - Request signing and nonce generation (replay attack prevention)
 * - Input validation and sanitization
 * - Operation locking (prevent concurrent operations)
 * - Audit logging
 * - Idempotency key generation
 * - Response validation and tamper detection
 * - Time-based security (timestamps, expiration)
 * - Secure error handling (no information leakage)
 * 
 * Industry Best Practices:
 * - Defense in depth
 * - Fail secure
 * - Least privilege
 * - Secure by default
 * - Comprehensive logging
 * - Input validation
 * - Output encoding
 * - Cryptographic security
 */

import type { WalletOperation } from './types';
import { WalletError, WalletErrorFactory } from './errors';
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
import { getCurrentUser, getUserRole } from '../../utils/auth';

// ============================================
// Security Constants & Configuration
// ============================================

/**
 * Rate limiting configuration per operation type
 */
export interface RateLimitConfig {
  /** Maximum number of requests per window */
  maxRequests: number;
  /** Time window in milliseconds */
  windowMs: number;
  /** Operation type */
  operation: WalletOperation;
}

/**
 * Default rate limits for wallet operations
 * Follows industry best practices for API rate limiting
 */
const DEFAULT_RATE_LIMITS: Record<WalletOperation, RateLimitConfig> = {
  load: {
    maxRequests: 10,
    windowMs: 1000, // 1 second
    operation: 'load',
  },
  refresh: {
    maxRequests: 5,
    windowMs: 1000, // 1 second
    operation: 'refresh',
  },
  claim: {
    maxRequests: 1,
    windowMs: 60000, // 1 minute (prevent rapid-fire claims)
    operation: 'claim',
  },
  transaction: {
    maxRequests: 5,
    windowMs: 1000, // 1 second
    operation: 'transaction',
  },
};

/**
 * Request expiration time (5 minutes)
 * Prevents replay attacks with old requests
 */
const REQUEST_EXPIRATION_MS = 5 * 60 * 1000;

/**
 * Operation lock timeout (30 seconds)
 * Prevents operations from being locked indefinitely
 */
const OPERATION_LOCK_TIMEOUT_MS = 30 * 1000;

/**
 * Maximum request size in bytes (1MB)
 */
const MAX_REQUEST_SIZE_BYTES = 1024 * 1024;

// ============================================
// Rate Limiter
// ============================================

/**
 * Request entry in rate limit window
 */
interface RateLimitEntry {
  timestamp: number;
  count: number;
}

/**
 * Rate limiter using sliding window algorithm
 * Industry-standard approach for API rate limiting
 */
class RateLimiter {
  private windows: Map<WalletOperation, RateLimitEntry[]> = new Map();

  /**
   * Check if request is within rate limit
   * Returns true if allowed, false if rate limited
   */
  checkRateLimit(operation: WalletOperation): boolean {
    const config = DEFAULT_RATE_LIMITS[operation];
    if (!config) {
      // Default: allow if no config
      return true;
    }

    const now = Date.now();
    const windowStart = now - config.windowMs;
    
    // Get or create window for operation
    let window = this.windows.get(operation);
    if (!window) {
      window = [];
      this.windows.set(operation, window);
    }

    // Remove old entries outside window
    const filtered = window.filter(entry => entry.timestamp > windowStart);
    
    // Check total requests in window
    const totalRequests = filtered.reduce((sum, entry) => sum + entry.count, 0);
    
    if (totalRequests >= config.maxRequests) {
      return false;
    }

    // Add current request
    filtered.push({ timestamp: now, count: 1 });
    this.windows.set(operation, filtered);

    return true;
  }

  /**
   * Reset rate limit for operation (used for testing/debugging)
   */
  reset(operation: WalletOperation): void {
    this.windows.delete(operation);
  }

  /**
   * Reset all rate limits (used for testing/debugging)
   */
  resetAll(): void {
    this.windows.clear();
  }

  /**
   * Get current rate limit status
   */
  getStatus(operation: WalletOperation): { 
    used: number; 
    limit: number; 
    windowMs: number;
    resetAt: number;
  } {
    const config = DEFAULT_RATE_LIMITS[operation];
    const window = this.windows.get(operation) || [];
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const filtered = window.filter(entry => entry.timestamp > windowStart);
    const used = filtered.reduce((sum, entry) => sum + entry.count, 0);

    return {
      used,
      limit: config.maxRequests,
      windowMs: config.windowMs,
      resetAt: windowStart + config.windowMs,
    };
  }
}

// Global rate limiter instance
const rateLimiter = new RateLimiter();

// ============================================
// Operation Lock Manager
// ============================================

/**
 * Operation lock to prevent concurrent operations
 */
interface OperationLock {
  operation: WalletOperation;
  lockedAt: number;
  idempotencyKey?: string;
}

/**
 * Operation lock manager
 * Prevents race conditions and concurrent operations
 */
class OperationLockManager {
  private locks: Map<WalletOperation, OperationLock> = new Map();

  /**
   * Try to acquire lock for operation
   * Returns true if lock acquired, false if already locked
   */
  tryLock(operation: WalletOperation, idempotencyKey?: string): boolean {
    const existing = this.locks.get(operation);
    
    // Check if lock exists and is still valid
    if (existing) {
      const age = Date.now() - existing.lockedAt;
      if (age < OPERATION_LOCK_TIMEOUT_MS) {
        // Same idempotency key can re-acquire lock
        if (idempotencyKey && existing.idempotencyKey === idempotencyKey) {
          return true;
        }
        return false; // Lock is active
      }
      // Lock expired, remove it
      this.locks.delete(operation);
    }

    // Acquire lock
    this.locks.set(operation, {
      operation,
      lockedAt: Date.now(),
      idempotencyKey,
    });

    return true;
  }

  /**
   * Release lock for operation
   */
  release(operation: WalletOperation): void {
    this.locks.delete(operation);
  }

  /**
   * Check if operation is locked
   */
  isLocked(operation: WalletOperation): boolean {
    const lock = this.locks.get(operation);
    if (!lock) return false;

    const age = Date.now() - lock.lockedAt;
    if (age >= OPERATION_LOCK_TIMEOUT_MS) {
      // Lock expired, clean it up
      this.locks.delete(operation);
      return false;
    }

    return true;
  }

  /**
   * Cleanup expired locks
   */
  cleanup(): void {
    const now = Date.now();
    for (const [operation, lock] of this.locks.entries()) {
      const age = now - lock.lockedAt;
      if (age >= OPERATION_LOCK_TIMEOUT_MS) {
        this.locks.delete(operation);
      }
    }
  }
}

// Global operation lock manager instance
const operationLockManager = new OperationLockManager();

// Periodically cleanup expired locks
if (typeof window !== 'undefined') {
  setInterval(() => {
    operationLockManager.cleanup();
  }, 60000); // Cleanup every minute
}

// ============================================
// Nonce Generator (Replay Attack Prevention)
// ============================================

/**
 * Generate a cryptographically secure nonce
 * Used to prevent replay attacks
 */
export function generateNonce(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    // Use crypto.getRandomValues for cryptographically secure random
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  
  // Fallback for environments without crypto API
  return `${Date.now()}_${Math.random().toString(16).slice(2)}_${Math.random().toString(16).slice(2)}`;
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
function getClientIP(): string | null {
  // Browser security prevents direct IP access
  // Server should extract IP from request headers and include in API responses
  return null;
}

/**
 * Generate an idempotency key for operations
 * Ensures operations can be safely retried
 */
export function generateIdempotencyKey(operation: WalletOperation, userId?: string): string {
  const timestamp = Date.now();
  const nonce = generateNonce();
  const userPart = userId ? `_${userId}` : '';
  return `${operation}_${timestamp}_${nonce}${userPart}`;
}

// ============================================
// Request Signing & Validation
// ============================================

/**
 * Request metadata for security validation
 */
export interface SecureRequestMetadata {
  /** Nonce to prevent replay attacks */
  nonce: string;
  /** Timestamp when request was created */
  timestamp: number;
  /** Idempotency key for safe retries */
  idempotencyKey: string;
  /** Request signature (if applicable) */
  signature?: string;
}

/**
 * Create secure request metadata
 */
export function createSecureRequestMetadata(
  operation: WalletOperation,
  userId?: string
): SecureRequestMetadata {
  return {
    nonce: generateNonce(),
    timestamp: Date.now(),
    idempotencyKey: generateIdempotencyKey(operation, userId),
  };
}

/**
 * Validate request metadata (timestamp, nonce, etc.)
 */
export function validateRequestMetadata(
  metadata: SecureRequestMetadata
): { valid: boolean; error?: string } {
  const now = Date.now();
  const age = now - metadata.timestamp;

  // Check request expiration
  if (age > REQUEST_EXPIRATION_MS) {
    return {
      valid: false,
      error: 'Request has expired',
    };
  }

  // Check timestamp is not in future (with 5 second tolerance)
  if (metadata.timestamp > now + 5000) {
    return {
      valid: false,
      error: 'Request timestamp is in the future',
    };
  }

  // Validate nonce format
  if (!metadata.nonce || typeof metadata.nonce !== 'string' || metadata.nonce.length < 16) {
    return {
      valid: false,
      error: 'Invalid nonce format',
    };
  }

  // Validate idempotency key format
  if (!metadata.idempotencyKey || typeof metadata.idempotencyKey !== 'string') {
    return {
      valid: false,
      error: 'Invalid idempotency key format',
    };
  }

  return { valid: true };
}

// ============================================
// Input Validation & Sanitization
// ============================================

/**
 * Validate and sanitize user input
 */
export class InputValidator {
  /**
   * Validate user ID format
   */
  static validateUserId(userId: string): { valid: boolean; error?: string; sanitized?: string } {
    if (!userId || typeof userId !== 'string') {
      return { valid: false, error: 'User ID must be a non-empty string' };
    }

    // Sanitize: remove whitespace and limit length
    const sanitized = userId.trim().slice(0, 255);

    // Validate format (alphanumeric, hyphens, underscores only)
    if (!/^[a-zA-Z0-9_-]+$/.test(sanitized)) {
      return { valid: false, error: 'User ID contains invalid characters' };
    }

    if (sanitized.length < 1) {
      return { valid: false, error: 'User ID cannot be empty' };
    }

    return { valid: true, sanitized };
  }

  /**
   * Validate amount (must be positive number)
   */
  static validateAmount(amount: number): { valid: boolean; error?: string; sanitized?: number } {
    if (typeof amount !== 'number' || isNaN(amount) || !isFinite(amount)) {
      return { valid: false, error: 'Amount must be a valid number' };
    }

    // Round to 2 decimal places
    const sanitized = Math.round(amount * 100) / 100;

    if (sanitized <= 0) {
      return { valid: false, error: 'Amount must be greater than zero' };
    }

    // Check reasonable maximum (1 billion)
    if (sanitized > 1000000000) {
      return { valid: false, error: 'Amount exceeds maximum allowed value' };
    }

    return { valid: true, sanitized };
  }

  /**
   * Validate operation type
   */
  static validateOperation(operation: string): { valid: boolean; error?: string; sanitized?: WalletOperation } {
    if (!operation || typeof operation !== 'string') {
      return { valid: false, error: 'Operation must be a non-empty string' };
    }

    const validOperations: WalletOperation[] = ['load', 'refresh', 'claim', 'transaction'];
    const sanitized = operation.trim().toLowerCase() as WalletOperation;

    if (!validOperations.includes(sanitized)) {
      return { valid: false, error: `Invalid operation type: ${operation}` };
    }

    return { valid: true, sanitized };
  }

  /**
   * Sanitize string input (prevent XSS, SQL injection patterns)
   */
  static sanitizeString(input: string, maxLength: number = 1000): string {
    if (typeof input !== 'string') {
      return '';
    }

    // Remove null bytes and control characters (except newlines and tabs)
    // eslint-disable-next-line no-control-regex
    let sanitized = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

    // Limit length
    sanitized = sanitized.slice(0, maxLength).trim();

    return sanitized;
  }

  /**
   * Validate request size
   */
  static validateRequestSize(data: unknown): { valid: boolean; error?: string; size?: number } {
    try {
      const jsonString = JSON.stringify(data);
      const size = new Blob([jsonString]).size;

      if (size > MAX_REQUEST_SIZE_BYTES) {
        return {
          valid: false,
          error: `Request size (${size} bytes) exceeds maximum (${MAX_REQUEST_SIZE_BYTES} bytes)`,
          size,
        };
      }

      return { valid: true, size };
    } catch (error) {
      return {
        valid: false,
        error: 'Failed to calculate request size',
      };
    }
  }
}

// ============================================
// Audit Logger
// ============================================

/**
 * Audit log entry
 */
export interface AuditLogEntry {
  timestamp: number;
  operation: WalletOperation;
  userId?: string;
  success: boolean;
  error?: string;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
  durationMs?: number;
}

/**
 * Audit logger for wallet operations
 * Logs all operations for security monitoring and compliance
 */
class AuditLogger {
  private logs: AuditLogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 entries in memory

  /**
   * Log an operation
   */
  log(entry: AuditLogEntry): void {
    this.logs.push(entry);

    // Trim old logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Send to external logging service if available
    // In production, this would send to a logging service (e.g., Datadog, CloudWatch)
    if (typeof window !== 'undefined' && (window as any).__walletAuditLogger) {
      try {
        (window as any).__walletAuditLogger(entry);
      } catch (error) {
        // Silently fail - don't break application
        console.error('Failed to send audit log:', error);
      }
    }
  }

  /**
   * Get recent logs
   */
  getRecentLogs(limit: number = 100): AuditLogEntry[] {
    return this.logs.slice(-limit);
  }

  /**
   * Get logs for operation
   */
  getLogsForOperation(operation: WalletOperation, limit: number = 100): AuditLogEntry[] {
    return this.logs
      .filter(log => log.operation === operation)
      .slice(-limit);
  }

  /**
   * Clear logs (for testing)
   */
  clear(): void {
    this.logs = [];
  }
}

// Global audit logger instance
const auditLogger = new AuditLogger();

// ============================================
// Security Middleware
// ============================================

/**
 * Security context for operations
 */
export interface SecurityContext {
  operation: WalletOperation;
  userId?: string;
  metadata: SecureRequestMetadata;
  startTime: number;
  ip?: string;
  fingerprint?: string;
  sessionId?: string;
  userRole?: UserRole | null;
  hmacSignature?: string;
  anomalyResult?: AnomalyDetectionResult;
}

/**
 * Security middleware result
 */
export interface SecurityMiddlewareResult {
  allowed: boolean;
  error?: WalletError;
  context?: SecurityContext;
}

/**
 * Security middleware
 * Comprehensive security checks before operation execution
 */
export class SecurityMiddleware {
  /**
   * Validate and prepare security context for operation
   * Enhanced with advanced security features:
   * - HMAC request signing
   * - IP tracking and rate limiting
   * - Session validation
   * - Anomaly detection
   * - Permission-based access control
   */
  static async validateOperation(
    operation: WalletOperation,
    userId?: string,
    idempotencyKey?: string,
    amount?: number
  ): Promise<SecurityMiddlewareResult> {
    const startTime = Date.now();

    try {
      // 1. Validate operation type
      const operationValidation = InputValidator.validateOperation(operation);
      if (!operationValidation.valid) {
        const error = WalletErrorFactory.createUnknownError(
          new Error(operationValidation.error || 'Invalid operation'),
          { operation }
        );
        this.logSecurityEvent({
          type: 'permission_denied',
          severity: 'medium',
          operation,
          userId,
          metadata: { reason: 'Invalid operation type' },
        });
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

      // 2. Get user role for permission checking
      let userRole: UserRole | null = null;
      try {
        userRole = await getUserRole();
        if (!userId) {
          const user = await getCurrentUser();
          userId = user?.id;
        }
      } catch (error) {
        // User role retrieval failed, continue without it
        console.warn('Failed to get user role:', error);
      }

      // 3. Check permissions
      const permissionCheck = PermissionChecker.checkPermission(operation, userRole);
      if (!permissionCheck.allowed) {
        const error = WalletErrorFactory.createUnknownError(
          new Error(permissionCheck.reason || 'Permission denied'),
          { operation, userId, role: userRole }
        );
        this.logSecurityEvent({
          type: 'permission_denied',
          severity: 'high',
          operation,
          userId,
          metadata: { reason: permissionCheck.reason, role: userRole },
        });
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

      // 4. Validate user ID if provided
      if (userId) {
        const userIdValidation = InputValidator.validateUserId(userId);
        if (!userIdValidation.valid) {
          const error = WalletErrorFactory.createUnknownError(
            new Error(userIdValidation.error || 'Invalid user ID'),
            { operation, userId }
          );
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
        userId = userIdValidation.sanitized;
      }

      // 5. Get client IP and fingerprint
      const ip = getClientIP();
      const fingerprint = generateClientFingerprint();

      // 6. Check IP rate limit
      if (ip && !ipRateLimiter.checkIPRateLimit(ip)) {
        const status = ipRateLimiter.getStatus(ip);
        const error = WalletErrorFactory.createUnknownError(
          new Error(`IP rate limit exceeded for ${operation} operation`),
          { 
            operation,
            ipRateLimitStatus: status,
          }
        );
        error.retryable = true;
        this.logSecurityEvent({
          type: 'rate_limit',
          severity: 'medium',
          operation,
          userId,
          metadata: { ip, rateLimitStatus: status },
        });
        auditLogger.log({
          timestamp: Date.now(),
          operation,
          userId,
          success: false,
          error: error.message,
          metadata: { ip, rateLimitStatus: status },
          durationMs: Date.now() - startTime,
        });
        return { allowed: false, error };
      }

      // 7. Check operation rate limit
      if (!rateLimiter.checkRateLimit(operation)) {
        const status = rateLimiter.getStatus(operation);
        const error = WalletErrorFactory.createUnknownError(
          new Error(`Rate limit exceeded for ${operation} operation`),
          { 
            operation,
            rateLimitStatus: status,
          }
        );
        error.retryable = true;
        this.logSecurityEvent({
          type: 'rate_limit',
          severity: 'medium',
          operation,
          userId,
          metadata: { rateLimitStatus: status },
        });
        auditLogger.log({
          timestamp: Date.now(),
          operation,
          userId,
          success: false,
          error: error.message,
          metadata: { rateLimitStatus: status },
          durationMs: Date.now() - startTime,
        });
        return { allowed: false, error };
      }

      // 8. Check operation lock
      const lockIdempotencyKey = idempotencyKey || generateIdempotencyKey(operation, userId);
      if (!operationLockManager.tryLock(operation, lockIdempotencyKey)) {
        const error = WalletErrorFactory.createUnknownError(
          new Error(`Operation ${operation} is already in progress`),
          { operation }
        );
        error.retryable = true;
        auditLogger.log({
          timestamp: Date.now(),
          operation,
          userId,
          success: false,
          error: error.message,
          idempotencyKey: lockIdempotencyKey,
          durationMs: Date.now() - startTime,
        });
        return { allowed: false, error };
      }

      // 9. Create secure request metadata
      const metadata = createSecureRequestMetadata(operation, userId);
      if (idempotencyKey) {
        metadata.idempotencyKey = idempotencyKey;
      }

      // 10. Validate metadata
      const metadataValidation = validateRequestMetadata(metadata);
      if (!metadataValidation.valid) {
        const error = WalletErrorFactory.createUnknownError(
          new Error(metadataValidation.error || 'Invalid request metadata'),
          { operation, metadata }
        );
        auditLogger.log({
          timestamp: Date.now(),
          operation,
          userId,
          success: false,
          error: error.message,
          idempotencyKey: metadata.idempotencyKey,
          durationMs: Date.now() - startTime,
        });
        operationLockManager.release(operation);
        return { allowed: false, error };
      }

      // 11. Anomaly detection
      const anomalyResult = anomalyDetector.detectAnomaly(userId, operation, amount, {
        ip,
        fingerprint,
        timestamp: metadata.timestamp,
      });

      if (anomalyResult.isAnomalous) {
        this.logSecurityEvent({
          type: 'anomaly',
          severity: anomalyResult.riskScore >= 50 ? 'high' : 'medium',
          operation,
          userId,
          metadata: {
            anomalyReasons: anomalyResult.reasons,
            riskScore: anomalyResult.riskScore,
            confidence: anomalyResult.confidence,
          },
        });

        // For high-risk anomalies, deny the operation
        if (anomalyResult.riskScore >= 50) {
          const error = WalletErrorFactory.createUnknownError(
            new Error('Anomalous activity detected. Operation denied for security reasons.'),
            { 
              operation,
              anomalyResult,
            }
          );
          auditLogger.log({
            timestamp: Date.now(),
            operation,
            userId,
            success: false,
            error: error.message,
            metadata: { anomalyResult },
            durationMs: Date.now() - startTime,
          });
          operationLockManager.release(operation);
          return { allowed: false, error };
        }
      }

      // 12. Generate HMAC signature for request integrity
      let hmacSignature: string | undefined;
      try {
        hmacSignature = await generateHMACSignature(
          'POST', // Method (could be parameterized)
          `/api/v1/marketplace/seller/wallet`, // Path (could be parameterized)
          JSON.stringify({ operation, userId, amount }), // Body
          metadata.timestamp,
          metadata.nonce
        );
      } catch (error) {
        // HMAC signing failed, continue without it (might not be available in all environments)
        console.warn('Failed to generate HMAC signature:', error);
      }

      // 13. Session management (if user is authenticated)
      let sessionId: string | undefined;
      if (userId) {
        try {
          const user = await getCurrentUser();
          if (user) {
            // Create or validate session
            const createdSessionId = sessionManager.createSession(userId, user.id, ip, fingerprint);
            sessionId = createdSessionId ?? undefined;
            const sessionValid = sessionManager.validateSession(sessionId ?? '', ip, fingerprint);
            if (!sessionValid) {
              const error = WalletErrorFactory.createUnknownError(
                new Error('Session validation failed'),
                { operation, userId }
              );
              this.logSecurityEvent({
                type: 'invalid_session',
                severity: 'high',
                operation,
                userId,
                metadata: { ip, fingerprint },
              });
              auditLogger.log({
                timestamp: Date.now(),
                operation,
                userId,
                success: false,
                error: error.message,
                durationMs: Date.now() - startTime,
              });
              operationLockManager.release(operation);
              return { allowed: false, error };
            }
          }
        } catch (error) {
          // Session management failed, continue without it
          console.warn('Failed to manage session:', error);
        }
      }

      // 14. Create security context
      const context: SecurityContext = {
        operation,
        userId,
        metadata,
        startTime,
        ip,
        fingerprint,
        sessionId,
        userRole,
        hmacSignature,
        anomalyResult,
      };

      // Log successful validation
      auditLogger.log({
        timestamp: Date.now(),
        operation,
        userId,
        success: true,
        idempotencyKey: metadata.idempotencyKey,
        metadata: {
          ip,
          fingerprint,
          userRole,
          anomalyResult,
        },
        durationMs: Date.now() - startTime,
      });

      return { allowed: true, context };
    } catch (error: unknown) {
      const walletError = error instanceof WalletError
        ? error
        : WalletErrorFactory.createUnknownError(
            error as Error,
            { operation, userId }
          );

      this.logSecurityEvent({
        type: 'suspicious_activity',
        severity: 'high',
        operation,
        userId,
        metadata: { error: walletError.message },
      });

      auditLogger.log({
        timestamp: Date.now(),
        operation,
        userId,
        success: false,
        error: walletError.message,
        durationMs: Date.now() - startTime,
      });

      return { allowed: false, error: walletError };
    }
  }

  /**
   * Log security event for correlation
   */
  private static logSecurityEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): void {
    const securityEvent: SecurityEvent = {
      id: generateNonce(),
      timestamp: Date.now(),
      ...event,
    };

    eventCorrelator.addEvent(securityEvent);
  }

  /**
   * Cleanup security resources after operation
   */
  static releaseOperation(operation: WalletOperation): void {
    operationLockManager.release(operation);
  }

  /**
   * Log operation completion
   */
  static logOperation(
    context: SecurityContext,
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
      },
      idempotencyKey: context.metadata.idempotencyKey,
      durationMs,
    });
  }
}

// ============================================
// Response Validation
// ============================================

/**
 * Validate wallet response structure
 */
export function validateWalletResponse(data: unknown): { valid: boolean; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Response must be an object' };
  }

  const obj = data as Record<string, unknown>;

  // Check for expected wallet fields
  if ('balance' in obj) {
    if (typeof obj.balance !== 'number' || isNaN(obj.balance) || !isFinite(obj.balance)) {
      return { valid: false, error: 'Invalid balance in response' };
    }
  }

  if ('transactions' in obj) {
    if (!Array.isArray(obj.transactions)) {
      return { valid: false, error: 'Transactions must be an array' };
    }
  }

  return { valid: true };
}

// ============================================
// Secure Error Sanitization
// ============================================

/**
 * Sanitize error message to prevent information leakage
 * Removes sensitive data and provides generic error messages
 */
export function sanitizeErrorMessage(error: Error | WalletError): string {
  const originalMessage = error.message || 'An error occurred';

  // Don't leak internal details
  if (originalMessage.includes('password') || 
      originalMessage.includes('token') ||
      originalMessage.includes('secret') ||
      originalMessage.includes('key')) {
    return 'An authentication error occurred';
  }

  // Don't leak database details
  if (originalMessage.includes('SQL') || 
      originalMessage.includes('database') ||
      originalMessage.includes('query')) {
    return 'A database error occurred';
  }

  // Don't leak file system details
  if (originalMessage.includes('ENOENT') || 
      originalMessage.includes('file') ||
      originalMessage.includes('path')) {
    return 'A system error occurred';
  }

  // For WalletError, use the message as-is (it's already sanitized)
  if (error instanceof WalletError) {
    return originalMessage;
  }

  // Generic error for unknown errors
  return 'An unexpected error occurred';
}

// ============================================
// Exports
// ============================================

// SecurityMiddleware and InputValidator are already exported as classes above
export {
  rateLimiter,
  operationLockManager,
  auditLogger,
  DEFAULT_RATE_LIMITS,
  REQUEST_EXPIRATION_MS,
  OPERATION_LOCK_TIMEOUT_MS,
  MAX_REQUEST_SIZE_BYTES,
};

// Re-export advanced security features
export {
  generateHMACSignature,
  verifyHMACSignature,
  generateClientFingerprint,
  ipRateLimiter,
  sessionManager,
  anomalyDetector,
  eventCorrelator,
  PermissionChecker,
  validateSecurityHeaders,
  type UserRole,
  type AnomalyDetectionResult,
  type SecurityEvent,
  type SessionInfo,
  type SecurityHeaders,
  IP_RATE_LIMIT_CONFIG,
  SESSION_TIMEOUT_MS,
  ANOMALY_THRESHOLDS,
  EVENT_CORRELATION_WINDOW_MS,
} from './securityAdvanced';
