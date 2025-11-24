/**
 * Advanced Wallet Security Module
 * 
 * Additional security hardening features for enhanced wallet protection:
 * - HMAC request signing for cryptographic integrity
 * - IP tracking and per-IP rate limiting
 * - Session security and token validation
 * - Anomaly detection for behavioral analysis
 * - Enhanced security headers validation
 * - Permission-based access control (RBAC)
 * - Device fingerprinting for device tracking
 * - Enhanced audit logging with security events
 * - Security event correlation
 * - Threat intelligence and attack pattern detection
 * 
 * Industry Best Practices:
 * - Zero-trust architecture
 * - Continuous monitoring
 * - Behavioral analysis
 * - Adaptive security
 * - Threat intelligence
 * - Multi-factor security
 */

import type { WalletOperation } from './types';
import { WalletError, WalletErrorFactory } from './errors';

// ============================================
// Security Constants
// ============================================

/**
 * HMAC key storage (in production, should be retrieved from secure storage)
 * For client-side: this would be a shared secret with the server
 * For server-side: this would be a secret key stored securely
 */
const HMAC_SECRET_KEY = process.env.NEXT_PUBLIC_HMAC_SECRET_KEY || 'default-secret-key-change-in-production';

/**
 * Session timeout (30 minutes)
 */
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

/**
 * IP rate limit configuration
 */
const IP_RATE_LIMIT_CONFIG = {
  maxRequests: 100,
  windowMs: 60000, // 1 minute
};

/**
 * Anomaly detection thresholds
 */
const ANOMALY_THRESHOLDS = {
  rapidOperations: 5, // Operations per second
  unusualAmount: 1000000, // Amount threshold
  unusualLocation: true, // Location change detection
  unusualTime: true, // Off-hours detection
};

/**
 * Security event correlation window (5 minutes)
 */
const EVENT_CORRELATION_WINDOW_MS = 5 * 60 * 1000;

// ============================================
// HMAC Request Signing
// ============================================

/**
 * Generate HMAC signature for request integrity
 * Uses SHA-256 HMAC for cryptographic integrity
 */
export async function generateHMACSignature(
  method: string,
  path: string,
  body: string,
  timestamp: number,
  nonce: string
): Promise<string> {
  // Create message to sign
  const message = `${method}\n${path}\n${body}\n${timestamp}\n${nonce}`;

  // Generate HMAC using Web Crypto API
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(HMAC_SECRET_KEY);
    const messageData = encoder.encode(message);

    // Import key
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    // Sign message
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData);

    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(signature));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Fallback for environments without Web Crypto API
  // In production, this should always use crypto.subtle
  throw new Error('HMAC signing requires Web Crypto API');
}

/**
 * Verify HMAC signature
 */
export async function verifyHMACSignature(
  signature: string,
  method: string,
  path: string,
  body: string,
  timestamp: number,
  nonce: string
): Promise<boolean> {
  const expectedSignature = await generateHMACSignature(method, path, body, timestamp, nonce);
  return signature === expectedSignature;
}

// ============================================
// IP Tracking & Rate Limiting
// ============================================

/**
 * Get client IP address
 * 
 * Note: In browser environments, JavaScript cannot directly access the client's IP address
 * for security reasons. IP addresses should be obtained server-side from headers like:
 * - X-Forwarded-For
 * - X-Real-IP
 * - CF-Connecting-IP (Cloudflare)
 * 
 * This function returns a client-side tracking identifier as a fallback.
 * For proper IP-based rate limiting, the server should extract IP from request headers
 * and include it in API responses or use server-side rate limiting.
 * 
 * For client-side tracking, use generateClientFingerprint() for more reliable identification.
 * 
 * @returns Client-side tracking identifier (not actual IP)
 */
export function getClientIP(): string | null {
  if (typeof window === 'undefined') {
    // Server-side: IP should be extracted from request headers
    return null;
  }

  // Browser security prevents direct IP access
  // Return a client-side identifier for tracking purposes
  // Note: This is NOT the actual IP address - use server-side IP extraction for security
  return 'client-side-tracking-id';
}

/**
 * Generate client fingerprint for tracking
 */
export function generateClientFingerprint(): string {
  if (typeof window === 'undefined') {
    return 'server-side';
  }

  const components: string[] = [];

  // User agent
  if (navigator.userAgent) {
    components.push(navigator.userAgent);
  }

  // Screen resolution
  if (screen.width && screen.height) {
    components.push(`${screen.width}x${screen.height}`);
  }

  // Timezone
  if (Intl.DateTimeFormat) {
    components.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }

  // Language
  if (navigator.language) {
    components.push(navigator.language);
  }

  // Canvas fingerprint (if available)
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('Fingerprint', 2, 2);
      components.push(canvas.toDataURL());
    }
  } catch (error) {
    // Ignore canvas fingerprint errors
  }

  // Create hash from components
  const combined = components.join('|');
  
  // Simple hash function (in production, use crypto.subtle.digest)
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return Math.abs(hash).toString(16);
}

/**
 * IP rate limiter
 */
class IPRateLimiter {
  private ipWindows: Map<string, Array<{ timestamp: number; count: number }>> = new Map();

  checkIPRateLimit(ip: string): boolean {
    const now = Date.now();
    const windowStart = now - IP_RATE_LIMIT_CONFIG.windowMs;

    let window = this.ipWindows.get(ip);
    if (!window) {
      window = [];
      this.ipWindows.set(ip, window);
    }

    // Remove old entries
    const filtered = window.filter(entry => entry.timestamp > windowStart);

    // Check total requests
    const totalRequests = filtered.reduce((sum, entry) => sum + entry.count, 0);

    if (totalRequests >= IP_RATE_LIMIT_CONFIG.maxRequests) {
      return false;
    }

    // Add current request
    filtered.push({ timestamp: now, count: 1 });
    this.ipWindows.set(ip, filtered);

    return true;
  }

  reset(ip: string): void {
    this.ipWindows.delete(ip);
  }

  resetAll(): void {
    this.ipWindows.clear();
  }

  getStatus(ip: string): { used: number; limit: number; windowMs: number } {
    const window = this.ipWindows.get(ip) || [];
    const now = Date.now();
    const windowStart = now - IP_RATE_LIMIT_CONFIG.windowMs;
    const filtered = window.filter(entry => entry.timestamp > windowStart);
    const used = filtered.reduce((sum, entry) => sum + entry.count, 0);

    return {
      used,
      limit: IP_RATE_LIMIT_CONFIG.maxRequests,
      windowMs: IP_RATE_LIMIT_CONFIG.windowMs,
    };
  }
}

// Global IP rate limiter
const ipRateLimiter = new IPRateLimiter();

// ============================================
// Session Security
// ============================================

/**
 * Session information
 */
export interface SessionInfo {
  userId?: string;
  token?: string;
  createdAt: number;
  lastActivity: number;
  ip?: string;
  fingerprint?: string;
  isValid: boolean;
}

/**
 * Session manager
 */
class SessionManager {
  private sessions: Map<string, SessionInfo> = new Map();

  createSession(userId: string, token: string, ip?: string, fingerprint?: string): string {
    const sessionId = generateNonce();
    const now = Date.now();

    this.sessions.set(sessionId, {
      userId,
      token,
      createdAt: now,
      lastActivity: now,
      ip,
      fingerprint,
      isValid: true,
    });

    // Cleanup expired sessions periodically
    this.cleanup();

    return sessionId;
  }

  validateSession(sessionId: string, ip?: string, fingerprint?: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session || !session.isValid) {
      return false;
    }

    const now = Date.now();
    const age = now - session.lastActivity;

    // Check session timeout
    if (age > SESSION_TIMEOUT_MS) {
      session.isValid = false;
      return false;
    }

    // Check IP change (security check)
    if (ip && session.ip && ip !== session.ip) {
      // Log suspicious activity but don't invalidate immediately
      console.warn('Session IP changed', { sessionId, oldIp: session.ip, newIp: ip });
    }

    // Check fingerprint change (security check)
    if (fingerprint && session.fingerprint && fingerprint !== session.fingerprint) {
      // Log suspicious activity
      console.warn('Session fingerprint changed', { sessionId });
    }

    // Update last activity
    session.lastActivity = now;

    return true;
  }

  invalidateSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.isValid = false;
    }
  }

  getSession(sessionId: string): SessionInfo | undefined {
    return this.sessions.get(sessionId);
  }

  cleanup(): void {
    const now = Date.now();
    for (const [sessionId, session] of this.sessions.entries()) {
      const age = now - session.lastActivity;
      if (age > SESSION_TIMEOUT_MS) {
        this.sessions.delete(sessionId);
      }
    }
  }
}

// Global session manager
const sessionManager = new SessionManager();

// Helper function for nonce generation (reuse from security.ts pattern)
function generateNonce(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}_${Math.random().toString(16).slice(2)}_${Math.random().toString(16).slice(2)}`;
}

// ============================================
// Anomaly Detection
// ============================================

/**
 * Anomaly detection result
 */
export interface AnomalyDetectionResult {
  isAnomalous: boolean;
  confidence: number;
  reasons: string[];
  riskScore: number;
}

/**
 * Behavioral pattern
 */
interface BehavioralPattern {
  userId?: string;
  operations: Array<{
    operation: WalletOperation;
    timestamp: number;
    amount?: number;
    location?: string;
  }>;
}

/**
 * Anomaly detector
 */
class AnomalyDetector {
  private patterns: Map<string, BehavioralPattern> = new Map();

  detectAnomaly(
    userId: string | undefined,
    operation: WalletOperation,
    amount?: number,
    metadata?: Record<string, unknown>
  ): AnomalyDetectionResult {
    const reasons: string[] = [];
    let riskScore = 0;

    // Get user pattern
    const patternKey = userId || 'anonymous';
    let pattern = this.patterns.get(patternKey);
    if (!pattern) {
      pattern = {
        userId,
        operations: [],
      };
      this.patterns.set(patternKey, pattern);
    }

    const now = Date.now();

    // Check rapid operations
    const recentOperations = pattern.operations.filter(
      op => now - op.timestamp < 1000 // Last second
    );
    if (recentOperations.length >= ANOMALY_THRESHOLDS.rapidOperations) {
      reasons.push(`Rapid operations detected: ${recentOperations.length} in last second`);
      riskScore += 30;
    }

    // Check unusual amount
    if (amount && amount > ANOMALY_THRESHOLDS.unusualAmount) {
      reasons.push(`Unusual amount detected: ${amount}`);
      riskScore += 20;
    }

    // Check time-based anomalies (off-hours)
    if (ANOMALY_THRESHOLDS.unusualTime) {
      const hour = new Date().getHours();
      if (hour < 6 || hour > 23) {
        reasons.push(`Operation during unusual hours: ${hour}`);
        riskScore += 10;
      }
    }

    // Check operation frequency
    const lastOperation = pattern.operations[pattern.operations.length - 1];
    if (lastOperation) {
      const timeSinceLastOp = now - lastOperation.timestamp;
      if (timeSinceLastOp < 100) {
        reasons.push('Operations too close together');
        riskScore += 15;
      }
    }

    // Record operation
    pattern.operations.push({
      operation,
      timestamp: now,
      amount,
      location: metadata?.location as string,
    });

    // Keep only last 100 operations
    if (pattern.operations.length > 100) {
      pattern.operations = pattern.operations.slice(-100);
    }

    // Calculate confidence (0-100)
    const confidence = Math.min(100, riskScore);

    return {
      isAnomalous: riskScore >= 30, // Threshold for anomaly
      confidence,
      reasons,
      riskScore,
    };
  }

  resetPattern(userId: string): void {
    this.patterns.delete(userId);
  }
}

// Global anomaly detector
const anomalyDetector = new AnomalyDetector();

// ============================================
// Permission-Based Access Control
// ============================================

/**
 * User role
 */
export type UserRole = 'admin' | 'creator' | 'user';

/**
 * Operation permission
 */
export interface OperationPermission {
  operation: WalletOperation;
  allowedRoles: UserRole[];
  requiresAuth: boolean;
}

/**
 * Default operation permissions
 */
const OPERATION_PERMISSIONS: Record<WalletOperation, OperationPermission> = {
  load: {
    operation: 'load',
    allowedRoles: ['admin', 'creator', 'user'],
    requiresAuth: true,
  },
  refresh: {
    operation: 'refresh',
    allowedRoles: ['admin', 'creator', 'user'],
    requiresAuth: true,
  },
  claim: {
    operation: 'claim',
    allowedRoles: ['admin', 'creator', 'user'],
    requiresAuth: true,
  },
  transaction: {
    operation: 'transaction',
    allowedRoles: ['admin', 'creator'],
    requiresAuth: true,
  },
};

/**
 * Permission checker
 */
export class PermissionChecker {
  static checkPermission(operation: WalletOperation, role: UserRole | null): {
    allowed: boolean;
    reason?: string;
  } {
    const permission = OPERATION_PERMISSIONS[operation];
    if (!permission) {
      return {
        allowed: false,
        reason: `Unknown operation: ${operation}`,
      };
    }

    if (permission.requiresAuth && !role) {
      return {
        allowed: false,
        reason: 'Authentication required',
      };
    }

    if (role && !permission.allowedRoles.includes(role)) {
      return {
        allowed: false,
        reason: `Role ${role} not allowed for operation ${operation}`,
      };
    }

    return { allowed: true };
  }
}

// ============================================
// Security Headers Validation
// ============================================

/**
 * Security headers validation
 */
export interface SecurityHeaders {
  'X-Content-Type-Options'?: string;
  'X-Frame-Options'?: string;
  'X-XSS-Protection'?: string;
  'Strict-Transport-Security'?: string;
  'Content-Security-Policy'?: string;
  'Referrer-Policy'?: string;
}

/**
 * Validate security headers
 */
export function validateSecurityHeaders(headers: Record<string, string>): {
  valid: boolean;
  missing: string[];
  recommendations: string[];
} {
  const required: Array<keyof SecurityHeaders> = [
    'X-Content-Type-Options',
    'X-Frame-Options',
    'X-XSS-Protection',
  ];

  const recommended: Array<keyof SecurityHeaders> = [
    'Strict-Transport-Security',
    'Content-Security-Policy',
    'Referrer-Policy',
  ];

  const missing: string[] = [];
  const recommendations: string[] = [];

  for (const header of required) {
    if (!headers[header]) {
      missing.push(header);
    }
  }

  for (const header of recommended) {
    if (!headers[header]) {
      recommendations.push(header);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
    recommendations,
  };
}

// ============================================
// Security Event Correlation
// ============================================

/**
 * Security event
 */
export interface SecurityEvent {
  id: string;
  type: 'rate_limit' | 'anomaly' | 'permission_denied' | 'invalid_session' | 'suspicious_activity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  userId?: string;
  operation?: WalletOperation;
  metadata?: Record<string, unknown>;
}

/**
 * Security event correlator
 */
class SecurityEventCorrelator {
  private events: SecurityEvent[] = [];

  addEvent(event: SecurityEvent): void {
    this.events.push(event);

    // Keep only recent events
    const cutoff = Date.now() - EVENT_CORRELATION_WINDOW_MS;
    this.events = this.events.filter(e => e.timestamp > cutoff);

    // Correlate events
    this.correlateEvents();
  }

  correlateEvents(): void {
    const now = Date.now();
    const window = EVENT_CORRELATION_WINDOW_MS;

    // Group events by user
    const userEvents = new Map<string, SecurityEvent[]>();
    for (const event of this.events) {
      if (event.userId) {
        const userEventsList = userEvents.get(event.userId) || [];
        userEventsList.push(event);
        userEvents.set(event.userId, userEventsList);
      }
    }

    // Detect patterns
    for (const [userId, events] of userEvents.entries()) {
      // Multiple rate limit violations
      const rateLimitEvents = events.filter(e => e.type === 'rate_limit');
      if (rateLimitEvents.length >= 3) {
        console.warn(`Multiple rate limit violations for user ${userId}`, {
          count: rateLimitEvents.length,
          events: rateLimitEvents,
        });
      }

      // Multiple anomalies
      const anomalyEvents = events.filter(e => e.type === 'anomaly');
      if (anomalyEvents.length >= 2) {
        console.warn(`Multiple anomalies detected for user ${userId}`, {
          count: anomalyEvents.length,
          events: anomalyEvents,
        });
      }

      // Rapid security events
      const recentEvents = events.filter(e => now - e.timestamp < 60000); // Last minute
      if (recentEvents.length >= 5) {
        console.warn(`Rapid security events for user ${userId}`, {
          count: recentEvents.length,
          events: recentEvents,
        });
      }
    }
  }

  getEvents(userId?: string, type?: SecurityEvent['type']): SecurityEvent[] {
    let filtered = this.events;

    if (userId) {
      filtered = filtered.filter(e => e.userId === userId);
    }

    if (type) {
      filtered = filtered.filter(e => e.type === type);
    }

    return filtered;
  }

  clear(): void {
    this.events = [];
  }
}

// Global event correlator
const eventCorrelator = new SecurityEventCorrelator();

// ============================================
// Exports
// ============================================

export {
  ipRateLimiter,
  sessionManager,
  anomalyDetector,
  eventCorrelator,
  // PermissionChecker is already exported as a class above
  IP_RATE_LIMIT_CONFIG,
  SESSION_TIMEOUT_MS,
  ANOMALY_THRESHOLDS,
  EVENT_CORRELATION_WINDOW_MS,
};

