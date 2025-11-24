import { config } from '../../../infrastructure/config';
import { prismaHealthCheck } from '../../../infrastructure/database/prisma';

export interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  environment: string;
  version: string;
  checks?: {
    database?: {
      status: 'ok' | 'error';
      latencyMs?: number;
      error?: string;
    };
  };
}

/**
 * Health check service
 * Provides liveness and readiness checks for the application
 */
export class HealthService {
  private static startTime = Date.now();

  /**
   * Basic health check (liveness probe)
   * Fast check to verify the service is running
   */
  static async getHealth(): Promise<HealthStatus> {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);

    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime,
      environment: config.nodeEnv,
      version: config.api.version,
    };
  }

  /**
   * Detailed health check (readiness probe)
   * Includes database connectivity and other critical dependencies
   */
  static async getDetailedHealth(): Promise<HealthStatus> {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    const checks: HealthStatus['checks'] = {};
    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';

    // Check database connectivity
    try {
      const dbHealth = await prismaHealthCheck();
      checks.database = {
        status: dbHealth.status === 'ok' ? 'ok' : 'error',
        latencyMs: dbHealth.latencyMs,
        error: dbHealth.error,
      };

      if (dbHealth.status !== 'ok') {
        overallStatus = 'unhealthy';
      }
    } catch (error) {
      checks.database = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown database error',
      };
      overallStatus = 'unhealthy';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime,
      environment: config.nodeEnv,
      version: config.api.version,
      checks,
    };
  }
}
