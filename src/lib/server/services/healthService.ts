import { config } from '../config';
import { neonDatabase, DatabaseHealth } from './neonDatabase';

export interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  uptime: {
    seconds: number;
    humanized: string;
  };
  process: {
    pid: number;
    nodeVersion: string;
  };
  resources: {
    memory: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
      arrayBuffers: number;
    };
    cpu: {
      user: number;
      system: number;
    };
  };
  neonAuth: {
    enabled: boolean;
    projectId?: string;
    publishableKeyPreview?: string;
    database: DatabaseHealth;
  };
}

const maskValue = (value?: string, left: number = 6): string | undefined => {
  if (!value) return undefined;
  if (value.length <= left + 4) return value;
  return `${value.slice(0, left)}...${value.slice(-4)}`;
};

const formatUptime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const parts = [];
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  parts.push(`${remainingSeconds}s`);

  return parts.join(' ');
};

export class HealthService {
  /**
   * Gather runtime diagnostics for health and readiness checks.
   */
  static async getStatus(options: { deep?: boolean } = {}): Promise<HealthStatus> {
    const { deep = false } = options;
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    const uptimeSeconds = process.uptime();

    let database: DatabaseHealth = {
      enabled: Boolean(config.neonAuth.databaseUrl),
      status: config.neonAuth.databaseUrl ? 'unknown' : 'disabled',
    };

    if (deep) {
      database = await neonDatabase.healthCheck();
    }

    return {
      status: database.status === 'error' ? 'degraded' : 'ok',
      service: 'gal-x-api',
      version: config.api.version,
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
      uptime: {
        seconds: Math.round(uptimeSeconds),
        humanized: formatUptime(uptimeSeconds),
      },
      process: {
        pid: process.pid,
        nodeVersion: process.version,
      },
      resources: {
        memory: {
          rss: memoryUsage.rss,
          heapTotal: memoryUsage.heapTotal,
          heapUsed: memoryUsage.heapUsed,
          external: memoryUsage.external,
          arrayBuffers: memoryUsage.arrayBuffers,
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system,
        },
      },
      neonAuth: {
        enabled: config.neonAuth.enabled,
        projectId: config.neonAuth.projectId,
        publishableKeyPreview: maskValue(config.neonAuth.publishableClientKey),
        database,
      },
    };
  }
}

export default HealthService;
