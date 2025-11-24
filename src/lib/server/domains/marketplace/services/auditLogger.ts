/**
 * Comprehensive Audit Logger
 * 
 * Immutable audit logging for marketplace operations.
 * Tracks all critical operations for compliance and security.
 */

import logger from '../../../shared/utils/logger';

/**
 * Audit log entry
 */
export interface AuditLogEntry {
  id: string;
  event: string;
  userId?: string;
  resourceId?: string;
  action: string;
  metadata: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  success: boolean;
  error?: string;
  durationMs?: number;
}

/**
 * Audit log query filters
 */
export interface AuditLogFilters {
  userId?: string;
  event?: string;
  resourceId?: string;
  startDate?: Date;
  endDate?: Date;
  success?: boolean;
  limit?: number;
  offset?: number;
}

/**
 * Audit Logger
 * In-memory audit log with immutable entries
 */
export class AuditLogger {
  // In-memory audit log store
  private static auditLogs: AuditLogEntry[] = [];
  private static maxLogs = 50000; // Keep last 50k entries

  /**
   * Log an audit event
   */
  static log(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): void {
    const auditEntry: AuditLogEntry = {
      ...entry,
      id: this.generateId(),
      timestamp: new Date(),
    };

    // Add to log
    this.auditLogs.push(auditEntry);

    // Cleanup old logs
    if (this.auditLogs.length > this.maxLogs) {
      this.auditLogs = this.auditLogs.slice(-this.maxLogs);
    }

    // Log to application logger
    const logLevel = entry.success ? 'info' : 'error';
    logger[logLevel]('Audit log entry', {
      event: entry.event,
      userId: entry.userId,
      resourceId: entry.resourceId,
      action: entry.action,
      success: entry.success,
      durationMs: entry.durationMs,
    });
  }

  /**
   * Log marketplace purchase
   */
  static logPurchase(
    purchaseId: string,
    buyerId: string,
    sellerId: string,
    listingId: string,
    amount: number,
    success: boolean,
    metadata?: Record<string, any>
  ): void {
    this.log({
      event: 'marketplace.purchase',
      userId: buyerId,
      resourceId: purchaseId,
      action: 'purchase',
      metadata: {
        purchaseId,
        buyerId,
        sellerId,
        listingId,
        amount,
        ...metadata,
      },
      success,
    });
  }

  /**
   * Log listing creation
   */
  static logListingCreation(
    listingId: string,
    sellerId: string,
    success: boolean,
    metadata?: Record<string, any>
  ): void {
    this.log({
      event: 'marketplace.listing.created',
      userId: sellerId,
      resourceId: listingId,
      action: 'create',
      metadata: {
        listingId,
        sellerId,
        ...metadata,
      },
      success,
    });
  }

  /**
   * Log listing update
   */
  static logListingUpdate(
    listingId: string,
    sellerId: string,
    updates: Record<string, any>,
    success: boolean,
    metadata?: Record<string, any>
  ): void {
    this.log({
      event: 'marketplace.listing.updated',
      userId: sellerId,
      resourceId: listingId,
      action: 'update',
      metadata: {
        listingId,
        sellerId,
        updates,
        ...metadata,
      },
      success,
    });
  }

  /**
   * Log rate limit hit
   */
  static logRateLimitHit(
    userId: string,
    endpoint: string,
    ipAddress?: string
  ): void {
    this.log({
      event: 'marketplace.rate_limit.hit',
      userId,
      action: 'rate_limit',
      metadata: {
        endpoint,
        ipAddress,
      },
      success: false,
    });
  }

  /**
   * Log fraud detection
   */
  static logFraudDetection(
    userId: string,
    transactionId: string,
    score: number,
    risk: string,
    blocked: boolean
  ): void {
    this.log({
      event: 'marketplace.fraud.detection',
      userId,
      resourceId: transactionId,
      action: 'fraud_check',
      metadata: {
        transactionId,
        score,
        risk,
        blocked,
      },
      success: !blocked,
    });
  }

  /**
   * Query audit logs
   */
  static query(filters: AuditLogFilters): AuditLogEntry[] {
    let results = [...this.auditLogs];

    // Apply filters
    if (filters.userId) {
      results = results.filter(log => log.userId === filters.userId);
    }

    if (filters.event) {
      results = results.filter(log => log.event === filters.event);
    }

    if (filters.resourceId) {
      results = results.filter(log => log.resourceId === filters.resourceId);
    }

    if (filters.startDate) {
      results = results.filter(log => log.timestamp >= filters.startDate!);
    }

    if (filters.endDate) {
      results = results.filter(log => log.timestamp <= filters.endDate!);
    }

    if (filters.success !== undefined) {
      results = results.filter(log => log.success === filters.success);
    }

    // Sort by timestamp (newest first)
    results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    const offset = filters.offset || 0;
    const limit = filters.limit || 100;

    return results.slice(offset, offset + limit);
  }

  /**
   * Get audit logs for a user
   */
  static getLogsForUser(userId: string, limit: number = 100): AuditLogEntry[] {
    return this.query({
      userId,
      limit,
    });
  }

  /**
   * Get audit logs for a resource
   */
  static getLogsForResource(resourceId: string, limit: number = 100): AuditLogEntry[] {
    return this.query({
      resourceId,
      limit,
    });
  }

  /**
   * Get audit logs for an event type
   */
  static getLogsForEvent(event: string, limit: number = 100): AuditLogEntry[] {
    return this.query({
      event,
      limit,
    });
  }

  /**
   * Get statistics
   */
  static getStats(): {
    totalLogs: number;
    events: Record<string, number>;
    successRate: number;
    dateRange: { start: Date; end: Date };
  } {
    const events: Record<string, number> = {};
    let successCount = 0;

    for (const log of this.auditLogs) {
      events[log.event] = (events[log.event] || 0) + 1;
      if (log.success) {
        successCount++;
      }
    }

    const timestamps = this.auditLogs.map(log => log.timestamp.getTime());
    const successRate = this.auditLogs.length > 0
      ? (successCount / this.auditLogs.length) * 100
      : 0;

    return {
      totalLogs: this.auditLogs.length,
      events,
      successRate,
      dateRange: {
        start: timestamps.length > 0 ? new Date(Math.min(...timestamps)) : new Date(),
        end: timestamps.length > 0 ? new Date(Math.max(...timestamps)) : new Date(),
      },
    };
  }

  /**
   * Generate unique ID
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

