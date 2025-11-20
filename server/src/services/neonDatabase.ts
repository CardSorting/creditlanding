import { Pool } from 'pg';
import { config } from '../config';
import logger from '../utils/logger';

export interface DatabaseHealth {
  enabled: boolean;
  status: 'ok' | 'error' | 'disabled' | 'unknown';
  latencyMs?: number;
  error?: string;
}

class NeonDatabase {
  private pool: Pool | null;

  constructor() {
    this.pool = config.neonAuth.databaseUrl
      ? new Pool({
        connectionString: config.neonAuth.databaseUrl,
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      })
      : null;
  }

  /**
   * Lightweight health check with SELECT 1.
   */
  async healthCheck(): Promise<DatabaseHealth> {
    if (!this.pool) {
      return {
        enabled: false,
        status: 'disabled',
      };
    }

    const start = performance.now();
    try {
      await this.pool.query('SELECT 1');
      const latencyMs = Math.round(performance.now() - start);

      return {
        enabled: true,
        status: 'ok',
        latencyMs,
      };
    } catch (error: any) {
      logger.warn('Database health check failed', {
        error: error?.message,
      });

      return {
        enabled: true,
        status: 'error',
        error: error?.message || 'Unknown database error',
      };
    }
  }

  /**
   * Get a pooled client for queries.
   */
  getPool(): Pool | null {
    return this.pool;
  }

  /**
   * Close the pool gracefully.
   */
  async shutdown(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      logger.info('Database pool closed');
    }
  }
}

export const neonDatabase = new NeonDatabase();
