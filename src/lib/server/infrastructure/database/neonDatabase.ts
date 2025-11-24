import { Pool } from 'pg';
import { config } from '../config';
import logger from '../../shared/utils/logger';
import { prismaHealthCheck } from './prisma';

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
   * Uses Prisma if available, falls back to pg Pool.
   */
  async healthCheck(): Promise<DatabaseHealth> {
    const dbUrl = config.neonAuth.databaseUrl;
    
    if (!dbUrl) {
      return {
        enabled: false,
        status: 'disabled',
      };
    }

    // Try Prisma first if DATABASE_URL is set
    if (process.env.DATABASE_URL) {
      try {
        const result = await prismaHealthCheck();
        return {
          enabled: true,
          ...result,
        };
      } catch (error: any) {
        logger.warn('Prisma health check failed, falling back to pg Pool', {
          error: error?.message,
        });
      }
    }

    // Fallback to pg Pool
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
   * @deprecated Consider using Prisma client directly via `prisma` export instead.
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
