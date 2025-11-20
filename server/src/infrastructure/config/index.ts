import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

type NodeEnv = 'development' | 'production' | 'test';
type LogLevel = 'error' | 'warn' | 'info' | 'http' | 'verbose' | 'debug' | 'silly';

interface Config {
  port: number;
  nodeEnv: NodeEnv;
  api: {
    version: string;
    baseUrl: string;
  };
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
  logging: {
    level: LogLevel;
    format: 'json' | 'simple';
  };
  neonAuth: {
    enabled: boolean;
    projectId?: string;
    publishableClientKey?: string;
    secretServerKey?: string;
    databaseUrl?: string;
  };
  gemini: {
    apiKey?: string;
    enabled: boolean;
  };
  storage: {
    backblaze: {
      enabled: boolean;
      keyId?: string;
      applicationKey?: string;
      bucketId?: string;
      bucketName?: string;
      downloadUrl?: string;
    };
  };
}

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_VERSION: z.string().default('1.0.0'),
  API_BASE_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().optional(),
  CORS_CREDENTIALS: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  LOG_LEVEL: z
    .enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'])
    .optional(),
  LOG_FORMAT: z.enum(['json', 'simple']).optional(),
  VITE_STACK_PROJECT_ID: z.string().optional(),
  VITE_STACK_PUBLISHABLE_CLIENT_KEY: z.string().optional(),
  STACK_SECRET_SERVER_KEY: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  B2_KEY_ID: z.string().optional(),
  B2_APPLICATION_KEY: z.string().optional(),
  B2_BUCKET_ID: z.string().optional(),
  B2_BUCKET_NAME: z.string().optional(),
  B2_DOWNLOAD_URL: z.string().url().optional(),
});

/**
 * Parses and validates CORS origin configuration
 * Supports:
 * - Single origin: "https://galx.ai"
 * - Multiple origins (comma-separated): "https://galx.ai,https://www.galx.ai"
 * - Wildcard (development only): "*"
 */
const parseCorsOrigin = (value?: string, nodeEnv: NodeEnv = 'development'): string | string[] => {
  // Default to wildcard for development, empty array for production (will be handled by validation)
  if (!value) {
    return nodeEnv === 'production' ? [] : '*';
  }

  // Handle wildcard explicitly
  if (value.trim() === '*') {
    if (nodeEnv === 'production') {
      throw new Error(
        'CORS wildcard origin (*) is not allowed in production. ' +
        'Please specify allowed origins explicitly via CORS_ORIGIN environment variable.'
      );
    }
    return '*';
  }

  // Parse comma-separated origins
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      // Validate URL format
      try {
        const url = new URL(origin);
        // Ensure HTTPS in production (except localhost)
        if (nodeEnv === 'production' && url.protocol !== 'https:' && !url.hostname.includes('localhost')) {
          throw new Error(`CORS origin must use HTTPS in production: ${origin}`);
        }
        return origin.replace(/\/+$/, ''); // Remove trailing slashes
      } catch (error) {
        throw new Error(`Invalid CORS origin format: ${origin}. Must be a valid URL.`);
      }
    });

  if (origins.length === 0) {
    throw new Error('CORS_ORIGIN must contain at least one valid origin');
  }

  return origins.length === 1 ? origins[0] : origins;
};

const getConfig = (): Config => {
  const env = envSchema.safeParse(process.env);

  if (!env.success) {
    const formatted = env.error.format();
    throw new Error(`Invalid environment configuration: ${JSON.stringify(formatted, null, 2)}`);
  }

  const nodeEnv = env.data.NODE_ENV as NodeEnv;

  // Parse CORS origin with environment-aware defaults
  let corsOrigin: string | string[];
  try {
    corsOrigin = parseCorsOrigin(env.data.CORS_ORIGIN, nodeEnv);
  } catch (error) {
    // In production, fail fast on invalid CORS config
    if (nodeEnv === 'production') {
      throw error;
    }
    // In development/test, log warning and use wildcard
    // Use console.warn to avoid circular dependency with logger
    console.warn('Invalid CORS configuration, using wildcard for development', {
      error: error instanceof Error ? error.message : String(error),
    });
    corsOrigin = '*';
  }

  return {
    port: env.data.PORT,
    nodeEnv,
    api: {
      version: env.data.API_VERSION,
      baseUrl: env.data.API_BASE_URL || `http://localhost:${env.data.PORT}`,
    },
    cors: {
      origin: corsOrigin,
      credentials: env.data.CORS_CREDENTIALS === 'true',
    },
    rateLimit: {
      windowMs: env.data.RATE_LIMIT_WINDOW_MS,
      max: env.data.RATE_LIMIT_MAX,
    },
    logging: {
      level: (env.data.LOG_LEVEL ||
        (nodeEnv === 'production' ? 'info' : 'debug')) as LogLevel,
      format: (env.data.LOG_FORMAT ||
        (nodeEnv === 'production' ? 'json' : 'simple')) as 'json' | 'simple',
    },
    neonAuth: {
      enabled: Boolean(
        env.data.VITE_STACK_PROJECT_ID &&
          env.data.VITE_STACK_PUBLISHABLE_CLIENT_KEY &&
          env.data.STACK_SECRET_SERVER_KEY
      ),
      projectId: env.data.VITE_STACK_PROJECT_ID,
      publishableClientKey: env.data.VITE_STACK_PUBLISHABLE_CLIENT_KEY,
      secretServerKey: env.data.STACK_SECRET_SERVER_KEY,
      databaseUrl: env.data.DATABASE_URL,
    },
    gemini: {
      apiKey: env.data.GEMINI_API_KEY,
      enabled: Boolean(env.data.GEMINI_API_KEY),
    },
    storage: {
      backblaze: {
        enabled: Boolean(
          env.data.B2_KEY_ID &&
            env.data.B2_APPLICATION_KEY &&
            env.data.B2_BUCKET_ID &&
            env.data.B2_BUCKET_NAME
        ),
        keyId: env.data.B2_KEY_ID,
        applicationKey: env.data.B2_APPLICATION_KEY,
        bucketId: env.data.B2_BUCKET_ID,
        bucketName: env.data.B2_BUCKET_NAME,
        downloadUrl: env.data.B2_DOWNLOAD_URL,
      },
    },
  };
};

export const config = getConfig();
export default config;
export type { Config };

