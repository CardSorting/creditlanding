import { config } from '../../../infrastructure/config';

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  environment: string;
  version: string;
}

/**
 * Health check service
 */
export class HealthService {
  private static startTime = Date.now();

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
}
