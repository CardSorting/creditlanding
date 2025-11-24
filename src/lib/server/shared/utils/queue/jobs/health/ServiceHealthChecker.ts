/**
 * Service Health Check System
 * Provides health monitoring and status reporting for services
 */

import logger from '../../../../utils/logger';
import { ServiceLocator, ServiceNames } from '../services/ServiceLocator';

/**
 * Health check status
 */
export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
  UNKNOWN = 'unknown',
}

/**
 * Health check result
 */
export interface HealthCheckResult {
  status: HealthStatus;
  message?: string;
  timestamp: number;
  details?: Record<string, any>;
}

/**
 * Health check function
 */
export type HealthCheckFunction = () => Promise<HealthCheckResult> | HealthCheckResult;

/**
 * Service health check configuration
 */
export interface ServiceHealthConfig {
  /** Service name */
  serviceName: string;
  /** Health check function */
  check: HealthCheckFunction;
  /** Check interval in milliseconds */
  interval?: number;
  /** Timeout for health check */
  timeout?: number;
  /** Whether to run check on initialization */
  runOnInit?: boolean;
}

/**
 * Service Health Checker
 * Monitors service health and provides status reporting
 */
export class ServiceHealthChecker {
  private readonly checks = new Map<string, ServiceHealthConfig>();
  private readonly results = new Map<string, HealthCheckResult>();
  private readonly intervals = new Map<string, NodeJS.Timeout>();

  /**
   * Register a health check
   */
  register(config: ServiceHealthConfig): void {
    this.checks.set(config.serviceName, config);

    // Run initial check if configured
    if (config.runOnInit !== false) {
      this.runCheck(config.serviceName).catch(error => {
        logger.error('Initial health check failed', {
          serviceName: config.serviceName,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }

    // Schedule periodic checks
    if (config.interval) {
      const interval = setInterval(() => {
        this.runCheck(config.serviceName).catch(error => {
          logger.error('Periodic health check failed', {
            serviceName: config.serviceName,
            error: error instanceof Error ? error.message : String(error),
          });
        });
      }, config.interval);

      this.intervals.set(config.serviceName, interval);
    }
  }

  /**
   * Run a health check
   */
  async runCheck(serviceName: string): Promise<HealthCheckResult> {
    const config = this.checks.get(serviceName);
    if (!config) {
      return {
        status: HealthStatus.UNKNOWN,
        message: `No health check registered for service "${serviceName}"`,
        timestamp: Date.now(),
      };
    }

    try {
      const timeout = config.timeout || 5000;
      const result = await Promise.race([
        Promise.resolve(config.check()),
        new Promise<HealthCheckResult>((_, reject) =>
          setTimeout(() => reject(new Error('Health check timeout')), timeout)
        ),
      ]);

      this.results.set(serviceName, result);
      return result;
    } catch (error) {
      const result: HealthCheckResult = {
        status: HealthStatus.UNHEALTHY,
        message: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      };

      this.results.set(serviceName, result);
      return result;
    }
  }

  /**
   * Get health status for a service
   */
  getStatus(serviceName: string): HealthCheckResult | undefined {
    return this.results.get(serviceName);
  }

  /**
   * Get all health statuses
   */
  getAllStatuses(): Map<string, HealthCheckResult> {
    return new Map(this.results);
  }

  /**
   * Check if service is healthy
   */
  isHealthy(serviceName: string): boolean {
    const result = this.results.get(serviceName);
    return result?.status === HealthStatus.HEALTHY;
  }

  /**
   * Get overall system health
   */
  getSystemHealth(): { overall: HealthStatus; services: Record<string, HealthStatus> } {
    const services: Record<string, HealthStatus> = {};
    let hasUnhealthy = false;
    let hasDegraded = false;

    for (const [serviceName, result] of this.results) {
      services[serviceName] = result.status;
      if (result.status === HealthStatus.UNHEALTHY) {
        hasUnhealthy = true;
      } else if (result.status === HealthStatus.DEGRADED) {
        hasDegraded = true;
      }
    }

    const overall = hasUnhealthy
      ? HealthStatus.UNHEALTHY
      : hasDegraded
      ? HealthStatus.DEGRADED
      : HealthStatus.HEALTHY;

    return { overall, services };
  }

  /**
   * Unregister a health check
   */
  unregister(serviceName: string): void {
    const interval = this.intervals.get(serviceName);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(serviceName);
    }

    this.checks.delete(serviceName);
    this.results.delete(serviceName);
  }

  /**
   * Clear all health checks
   */
  clear(): void {
    for (const interval of this.intervals.values()) {
      clearInterval(interval);
    }

    this.intervals.clear();
    this.checks.clear();
    this.results.clear();
  }
}

/**
 * Singleton instance
 */
export const serviceHealthChecker = new ServiceHealthChecker();

/**
 * Default health checks for common services
 */
export const DefaultHealthChecks: ServiceHealthConfig[] = [
  {
    serviceName: ServiceNames.DATABASE_POOL,
    check: async () => {
      try {
        const pool = ServiceLocator.get<any>(ServiceNames.DATABASE_POOL);
        // Simple query to check database connectivity
        await pool.query('SELECT 1');
        return {
          status: HealthStatus.HEALTHY,
          timestamp: Date.now(),
        };
      } catch (error) {
        return {
          status: HealthStatus.UNHEALTHY,
          message: error instanceof Error ? error.message : String(error),
          timestamp: Date.now(),
        };
      }
    },
    interval: 30000, // Check every 30 seconds
    timeout: 5000,
  },
];

