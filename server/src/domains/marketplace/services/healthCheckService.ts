/**
 * Health Check Service
 * 
 * Comprehensive health checks for marketplace services and dependencies.
 */

import logger from '../../../shared/utils/logger';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { CircuitBreakerManager } from './circuitBreaker';
import { AdvancedRateLimiter } from './rateLimiter';
import { ListingCacheManager } from '../cache/listingCacheManager';

/**
 * Health status
 */
export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
}

/**
 * Service health check result
 */
export interface ServiceHealthCheck {
  service: string;
  status: HealthStatus;
  latency?: number;
  error?: string;
  details?: Record<string, any>;
}

/**
 * Overall health status
 */
export interface HealthStatusResult {
  overall: HealthStatus;
  timestamp: Date;
  services: ServiceHealthCheck[];
  summary: {
    healthy: number;
    degraded: number;
    unhealthy: number;
  };
}

/**
 * Health Check Service
 */
export class HealthCheckService {
  /**
   * Check overall health
   */
  static async checkHealth(): Promise<HealthStatusResult> {
    const startTime = Date.now();
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkCache(),
      this.checkCircuitBreakers(),
      this.checkRateLimiter(),
      this.checkEventSystem(),
    ]);

    const services: ServiceHealthCheck[] = checks.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          service: ['database', 'cache', 'circuitBreakers', 'rateLimiter', 'eventSystem'][index],
          status: HealthStatus.UNHEALTHY,
          error: result.reason?.message || 'Unknown error',
        };
      }
    });

    const summary = {
      healthy: services.filter(s => s.status === HealthStatus.HEALTHY).length,
      degraded: services.filter(s => s.status === HealthStatus.DEGRADED).length,
      unhealthy: services.filter(s => s.status === HealthStatus.UNHEALTHY).length,
    };

    // Determine overall status
    let overall: HealthStatus;
    if (summary.unhealthy > 0) {
      overall = HealthStatus.UNHEALTHY;
    } else if (summary.degraded > summary.healthy) {
      overall = HealthStatus.DEGRADED;
    } else {
      overall = HealthStatus.HEALTHY;
    }

    const duration = Date.now() - startTime;

    logger.info('Health check completed', {
      overall,
      duration,
      summary,
    });

    return {
      overall,
      timestamp: new Date(),
      services,
      summary,
    };
  }

  /**
   * Check database health
   */
  private static async checkDatabase(): Promise<ServiceHealthCheck> {
    const startTime = Date.now();
    
    try {
      const pool = neonDatabase.getPool();
      if (!pool) {
        return {
          service: 'database',
          status: HealthStatus.UNHEALTHY,
          error: 'Database pool not available',
        };
      }

      const client = await pool.connect();
      try {
        await client.query('SELECT 1');
        const latency = Date.now() - startTime;
        
        return {
          service: 'database',
          status: latency < 100 ? HealthStatus.HEALTHY : HealthStatus.DEGRADED,
          latency,
          details: {
            poolSize: pool.totalCount,
            idleConnections: pool.idleCount,
            waitingClients: pool.waitingCount,
          },
        };
      } finally {
        client.release();
      }
    } catch (error) {
      return {
        service: 'database',
        status: HealthStatus.UNHEALTHY,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Check cache health
   */
  private static async checkCache(): Promise<ServiceHealthCheck> {
    const startTime = Date.now();
    
    try {
      // Try to get cache stats
      const stats = ListingCacheManager.getStats();
      const latency = Date.now() - startTime;

      return {
        service: 'cache',
        status: HealthStatus.HEALTHY,
        latency,
        details: stats,
      };
    } catch (error) {
      return {
        service: 'cache',
        status: HealthStatus.DEGRADED,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Check circuit breakers health
   */
  private static async checkCircuitBreakers(): Promise<ServiceHealthCheck> {
    try {
      const stats = CircuitBreakerManager.getAllStats();
      const openBreakers = Object.values(stats).filter(s => s.state === 'open').length;
      const totalBreakers = Object.keys(stats).length;

      let status: HealthStatus = HealthStatus.HEALTHY;
      if (openBreakers > 0) {
        status = openBreakers > totalBreakers / 2
          ? HealthStatus.UNHEALTHY
          : HealthStatus.DEGRADED;
      }

      return {
        service: 'circuitBreakers',
        status,
        details: {
          total: totalBreakers,
          open: openBreakers,
          stats,
        },
      };
    } catch (error) {
      return {
        service: 'circuitBreakers',
        status: HealthStatus.DEGRADED,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Check rate limiter health
   */
  private static async checkRateLimiter(): Promise<ServiceHealthCheck> {
    try {
      const stats = AdvancedRateLimiter.getStats();

      return {
        service: 'rateLimiter',
        status: HealthStatus.HEALTHY,
        details: stats,
      };
    } catch (error) {
      return {
        service: 'rateLimiter',
        status: HealthStatus.DEGRADED,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Check event system health
   */
  private static async checkEventSystem(): Promise<ServiceHealthCheck> {
    try {
      // Simple check - verify event emitter is available
      const { domainEvents } = await import('../../../shared/events/event-emitter');
      
      return {
        service: 'eventSystem',
        status: HealthStatus.HEALTHY,
        details: {
          listeners: domainEvents.listenerCount('*'),
        },
      };
    } catch (error) {
      return {
        service: 'eventSystem',
        status: HealthStatus.DEGRADED,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Check specific service health
   */
  static async checkService(service: string): Promise<ServiceHealthCheck | null> {
    switch (service) {
      case 'database':
        return this.checkDatabase();
      case 'cache':
        return this.checkCache();
      case 'circuitBreakers':
        return this.checkCircuitBreakers();
      case 'rateLimiter':
        return this.checkRateLimiter();
      case 'eventSystem':
        return this.checkEventSystem();
      default:
        return null;
    }
  }
}

