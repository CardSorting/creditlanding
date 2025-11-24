import { PrismaClient, Prisma } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const nodeEnv = process.env.NODE_ENV || 'development';

const createPrismaClient = (): PrismaClient => {
  const logConfig: Prisma.LogDefinition[] = nodeEnv === 'development'
    ? [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'event' },
        { level: 'warn', emit: 'event' },
      ]
    : [{ level: 'error', emit: 'event' }];

  const client = new PrismaClient({
    log: logConfig,
    errorFormat: nodeEnv === 'development' ? 'pretty' : 'minimal',
  });

  // Log queries in development
  if (nodeEnv === 'development') {
    client.$on('query', (e: Prisma.QueryEvent) => {
      console.debug('Prisma Query', {
        model: e.target,
        action: e.query.split(' ')[0],
        durationMs: e.duration,
      });
    });
  }

  // Log errors
  client.$on('error', (e: Prisma.LogEvent) => {
    console.error('Prisma Error', { message: e.message });
  });

  // Log warnings
  client.$on('warn', (e: Prisma.LogEvent) => {
    console.warn('Prisma Warning', { message: e.message });
  });

  return client;
};

// Next.js optimization: Store Prisma client in globalThis to prevent
// multiple instances during hot reloads and in serverless environments
export const prisma = globalThis.prisma ?? createPrismaClient();

// Always store in globalThis for Next.js compatibility
// This prevents multiple Prisma Client instances in serverless functions
if (!globalThis.prisma) {
  globalThis.prisma = prisma;
}

/**
 * Health check using Prisma
 */
export async function prismaHealthCheck(): Promise<{ 
  status: 'ok' | 'error'; 
  latencyMs?: number; 
  error?: string;
}> {
  const start = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);
    return { status: 'ok', latencyMs };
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
}

