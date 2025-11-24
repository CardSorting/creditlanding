/**
 * Comprehensive Audit Logging Service
 * 
 * Records all significant operations for compliance, security,
 * and debugging purposes.
 * 
 * Supports:
 * - SOX compliance (financial audit)
 * - PCI-DSS compliance (security audit)
 * - Security investigations
 * - Change tracking
 */

import { PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { creditLogger } from '../utils/logger';

/**
 * Audit log entry
 */
export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  changes: AuditChange[];
  ipAddress?: string;
  userAgent?: string;
  result: 'success' | 'failure';
  errorMessage?: string;
  metadata?: Record<string, any>;
}

/**
 * Audit change record
 */
export interface AuditChange {
  field: string;
  oldValue: any;
  newValue: any;
}

/**
 * Audit logger service
 */
export class AuditLogger {
  /**
   * Log an audit entry
   */
  static async log(
    entry: Omit<AuditLogEntry, 'id' | 'timestamp'>,
    client?: PoolClient
  ): Promise<void> {
    const auditEntry: AuditLogEntry = {
      id: uuidv4(),
      timestamp: new Date(),
      ...entry,
    };

    // Log to application logger
    creditLogger.info('Audit log entry', {
      auditId: auditEntry.id,
      userId: auditEntry.userId,
      action: auditEntry.action,
      resourceType: auditEntry.resourceType,
      result: auditEntry.result,
    });

    // Store in database if client provided
    if (client) {
      await this.storeAuditEntry(auditEntry, client);
    }
  }

  /**
   * Log a successful operation
   */
  static async logSuccess(
    userId: string,
    action: string,
    resourceType: string,
    resourceId: string,
    changes: AuditChange[],
    options: {
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
      client?: PoolClient;
    } = {}
  ): Promise<void> {
    await this.log(
      {
        userId,
        action,
        resourceType,
        resourceId,
        changes,
        ipAddress: options.ipAddress,
        userAgent: options.userAgent,
        result: 'success',
        metadata: options.metadata,
      },
      options.client
    );
  }

  /**
   * Log a failed operation
   */
  static async logFailure(
    userId: string,
    action: string,
    resourceType: string,
    resourceId: string,
    errorMessage: string,
    options: {
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
      client?: PoolClient;
    } = {}
  ): Promise<void> {
    await this.log(
      {
        userId,
        action,
        resourceType,
        resourceId,
        changes: [],
        ipAddress: options.ipAddress,
        userAgent: options.userAgent,
        result: 'failure',
        errorMessage,
        metadata: options.metadata,
      },
      options.client
    );
  }

  /**
   * Log balance adjustment
   */
  static async logBalanceAdjustment(
    userId: string,
    delta: number,
    previousBalance: number,
    newBalance: number,
    operationType: string,
    transactionId?: string,
    options: {
      ipAddress?: string;
      userAgent?: string;
      client?: PoolClient;
    } = {}
  ): Promise<void> {
    await this.logSuccess(
      userId,
      'balance_adjustment',
      'credit_wallet',
      userId,
      [
        {
          field: 'balance',
          oldValue: previousBalance,
          newValue: newBalance,
        },
        {
          field: 'delta',
          oldValue: 0,
          newValue: delta,
        },
      ],
      {
        ...options,
        metadata: {
          operationType,
          transactionId,
        },
      }
    );
  }

  /**
   * Log purchase transaction
   */
  static async logPurchase(
    buyerId: string,
    sellerId: string,
    amount: number,
    listingId?: string,
    buyerTransactionId?: string,
    sellerTransactionId?: string,
    options: {
      ipAddress?: string;
      userAgent?: string;
      client?: PoolClient;
    } = {}
  ): Promise<void> {
    // Log buyer side
    await this.logSuccess(
      buyerId,
      'purchase',
      'credit_transaction',
      buyerTransactionId || 'unknown',
      [
        {
          field: 'amount',
          oldValue: 0,
          newValue: -amount,
        },
      ],
      {
        ...options,
        metadata: {
          listingId,
          counterpartyId: sellerId,
          transactionId: buyerTransactionId,
        },
      }
    );

    // Log seller side
    await this.logSuccess(
      sellerId,
      'sale',
      'credit_transaction',
      sellerTransactionId || 'unknown',
      [
        {
          field: 'amount',
          oldValue: 0,
          newValue: amount,
        },
      ],
      {
        ...options,
        metadata: {
          listingId,
          counterpartyId: buyerId,
          transactionId: sellerTransactionId,
        },
      }
    );
  }

  /**
   * Log daily claim
   */
  static async logDailyClaim(
    userId: string,
    amount: number,
    newBalance: number,
    weeklyTotal: number,
    transactionId: string,
    options: {
      ipAddress?: string;
      userAgent?: string;
      client?: PoolClient;
    } = {}
  ): Promise<void> {
    await this.logSuccess(
      userId,
      'daily_claim',
      'credit_wallet',
      userId,
      [
        {
          field: 'balance',
          oldValue: newBalance - amount,
          newValue: newBalance,
        },
        {
          field: 'weeklyTotal',
          oldValue: weeklyTotal - amount,
          newValue: weeklyTotal,
        },
      ],
      {
        ...options,
        metadata: {
          transactionId,
          claimAmount: amount,
        },
      }
    );
  }

  /**
   * Store audit entry in database
   */
  private static async storeAuditEntry(
    entry: AuditLogEntry,
    client: PoolClient
  ): Promise<void> {
    try {
      await client.query(
        `
          INSERT INTO credit_audit_log (
            id, timestamp, user_id, action, resource_type, resource_id,
            changes, ip_address, user_agent, result, error_message, metadata
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `,
        [
          entry.id,
          entry.timestamp,
          entry.userId,
          entry.action,
          entry.resourceType,
          entry.resourceId,
          JSON.stringify(entry.changes),
          entry.ipAddress || null,
          entry.userAgent || null,
          entry.result,
          entry.errorMessage || null,
          entry.metadata ? JSON.stringify(entry.metadata) : null,
        ]
      );
    } catch (error: any) {
      // If audit log table doesn't exist, log warning but don't fail
      if (error.code === '42P01') {
        creditLogger.warn('Audit log table does not exist. Skipping audit storage.', {
          action: entry.action,
        });
      } else {
        creditLogger.error('Failed to store audit log entry', error, {
          auditId: entry.id,
          action: entry.action,
        });
        // Don't throw - audit logging failure shouldn't break operations
      }
    }
  }

  /**
   * Query audit log entries
   */
  static async queryAuditLog(
    filters: {
      userId?: string;
      action?: string;
      resourceType?: string;
      resourceId?: string;
      startDate?: Date;
      endDate?: Date;
      result?: 'success' | 'failure';
      limit?: number;
      offset?: number;
    },
    client: PoolClient
  ): Promise<AuditLogEntry[]> {
    let query = 'SELECT * FROM credit_audit_log WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.userId) {
      query += ` AND user_id = $${paramIndex++}`;
      params.push(filters.userId);
    }

    if (filters.action) {
      query += ` AND action = $${paramIndex++}`;
      params.push(filters.action);
    }

    if (filters.resourceType) {
      query += ` AND resource_type = $${paramIndex++}`;
      params.push(filters.resourceType);
    }

    if (filters.resourceId) {
      query += ` AND resource_id = $${paramIndex++}`;
      params.push(filters.resourceId);
    }

    if (filters.startDate) {
      query += ` AND timestamp >= $${paramIndex++}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND timestamp <= $${paramIndex++}`;
      params.push(filters.endDate);
    }

    if (filters.result) {
      query += ` AND result = $${paramIndex++}`;
      params.push(filters.result);
    }

    query += ' ORDER BY timestamp DESC';

    if (filters.limit) {
      query += ` LIMIT $${paramIndex++}`;
      params.push(filters.limit);
    }

    if (filters.offset) {
      query += ` OFFSET $${paramIndex++}`;
      params.push(filters.offset);
    }

    const result = await client.query(query, params);

    return result.rows.map((row: any) => ({
      id: row.id,
      timestamp: row.timestamp,
      userId: row.user_id,
      action: row.action,
      resourceType: row.resource_type,
      resourceId: row.resource_id,
      changes: JSON.parse(row.changes || '[]'),
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      result: row.result,
      errorMessage: row.error_message,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
    }));
  }
}

