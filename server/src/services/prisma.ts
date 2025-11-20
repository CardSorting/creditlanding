import { PrismaClient, Prisma } from '@prisma/client';
import { config } from '../config';
import logger from '../utils/logger';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const assertSecureDatabaseUrl = (): void => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    logger.warn('DATABASE_URL is not set; Prisma client will fail to initialize');
    return;
  }

  try {
    const url = new URL(databaseUrl);
    const sslMode = url.searchParams.get('sslmode');
    const isSecure = sslMode && ['require', 'verify-full', 'verify-ca'].includes(sslMode);

    if (config.nodeEnv === 'production' && !isSecure) {
      logger.warn(
        'DATABASE_URL is missing sslmode=require/verify-full; enforce TLS for production connections'
      );
    }
  } catch (error) {
    logger.warn('Unable to parse DATABASE_URL for safety checks', {
      error: (error as Error).message,
    });
  }
};

const blockUnsafeRawQueries = (client: PrismaClient): void => {
  const forbid = () => {
    throw new Error(
      'Use parameterized queries via $queryRaw instead of $executeRawUnsafe to avoid SQL injection risks.'
    );
  };

  // Overwrite to enforce code-level guardrails
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (client as any).$executeRawUnsafe = forbid;
};

/**
 * Prisma Client singleton with best practices
 * 
 * Features:
 * - Singleton pattern for development hot-reloading
 * - Query logging in development
 * - Middleware for query timing and error logging
 * - Connection pooling configuration
 * - Graceful shutdown handling
 */
const createPrismaClient = (): PrismaClient => {
  assertSecureDatabaseUrl();

  const logConfig: Prisma.LogDefinition[] = config.nodeEnv === 'development'
    ? [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'event' },
        { level: 'warn', emit: 'event' },
      ]
    : [{ level: 'error', emit: 'event' }];

  const client = new PrismaClient({
    log: logConfig,
    errorFormat: config.nodeEnv === 'development' ? 'pretty' : 'minimal',
  });

 // Log queries in development
  if (config.nodeEnv === 'development') {
    client.$on('query', (e: Prisma.QueryEvent) => {
      // Redact parameters to avoid leaking secrets in dev logs
      logger.debug('Prisma Query', {
        model: e.target,
        action: e.query.split(' ')[0],
        durationMs: e.duration,
        paramsRedacted: true,
      });
    });
  }

  // Log errors
  client.$on('error', (e: Prisma.LogEvent) => {
    logger.error('Prisma Error', { message: e.message });
  });

  // Log warnings
  client.$on('warn', (e: Prisma.LogEvent) => {
    logger.warn('Prisma Warning', { message: e.message });
  });

  // Note: Prisma middleware ($use) has been deprecated in v5+
  // Use Prisma extensions if you need to add custom middleware
  // For now, query timing and error enrichment are handled via logging events

  // Middleware for query timing (disabled - use extensions instead)
  // client.$use(async (params, next) => {
  //   const before = Date.now();
  //   const result = await next(params);
  //   const after = Date.now();
  //   const duration = after - before;
  //
  //   // Log slow queries (> 1000ms)
  //   if (duration > 1000) {
  //     logger.warn('Slow Query Detected', {
  //       model: params.model,
  //       action: params.action,
  //       duration: `${duration}ms`,
  //     });
  //   }
  //
  //   return result;
  // });

  // Middleware for error enrichment (disabled - use extensions instead)
  // client.$use(async (params, next) => {
  //   try {
  //     return await next(params);
  //   } catch (error) {
  //     if (error instanceof Prisma.PrismaClientKnownRequestError) {
  //       logger.error('Prisma Known Error', {
  //         code: error.code,
  //         meta: error.meta,
  //         model: params.model,
  //         action: params.action,
  //       });
  //     } else if (error instanceof Prisma.PrismaClientValidationError) {
  //       logger.error('Prisma Validation Error', {
  //         model: params.model,
  //         action: params.action,
  //       });
  //     }
  //     throw error;
  //   }
  // });

  blockUnsafeRawQueries(client);

  return client;
};

export const prisma = globalThis.prisma ?? createPrismaClient();

if (config.nodeEnv !== 'production') {
  globalThis.prisma = prisma;
}

/**
 * Health check using Prisma
 */
export async function prismaHealthCheck(): Promise<{ 
  status: 'ok' | 'error'; 
  latencyMs?: number; 
  error?: string;
  connectionCount?: number;
}> {
  const start = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);
    
    // Get connection count if available
    let connectionCount: number | undefined;
    try {
      const result = await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT count(*) as count 
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `;
      connectionCount = Number(result[0]?.count || 0);
    } catch {
      // Ignore if we can't get connection count
    }

    return { status: 'ok', latencyMs, connectionCount };
  } catch (error: any) {
    return {
      status: 'error',
      error: error?.message || 'Unknown database error',
    };
  }
}

/**
 * Gracefully disconnect Prisma client
 */
export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect();
  logger.info('Prisma client disconnected');
}

// Graceful shutdown handlers
process.on('beforeExit', disconnectPrisma);
process.on('SIGINT', async () => {
  await disconnectPrisma();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await disconnectPrisma();
  process.exit(0);
});

export default prisma;
