import winston from 'winston';
import { requestContext } from './requestContext';

const { combine, timestamp, errors, json, printf, colorize } = winston.format;

// Attach request context (request id, method, path) to every log entry
const requestContextFormat = winston.format((info) => {
  const context = requestContext.get();

  if (context) {
    info.requestId = info.requestId || context.requestId;
    info.path = info.path || context.path;
    info.method = info.method || context.method;
  }

  return info;
});

// Custom format for development
const devFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  let log = `${timestamp} [${level}]: ${message}`;
  
  if (stack) {
    log += `\n${stack}`;
  }
  
  if (Object.keys(meta).length > 0) {
    log += `\n${JSON.stringify(meta, null, 2)}`;
  }
  
  return log;
});

const commonFormats = [
  errors({ stack: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  requestContextFormat(),
];

/**
 * Get logger configuration from environment variables directly
 * This prevents circular dependencies with config module
 * 
 * Circular dependency prevention:
 * - Logger should NOT import config at module initialization
 * - Instead, read env vars directly or use lazy loading
 */
const getLoggerConfig = () => {
  const nodeEnv = (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test';
  const logLevel = process.env.LOG_LEVEL || (nodeEnv === 'production' ? 'info' : 'debug');
  const logFormat = process.env.LOG_FORMAT || (nodeEnv === 'production' ? 'json' : 'simple') as 'json' | 'simple';
  
  return {
    nodeEnv,
    level: logLevel,
    format: logFormat,
  };
};

// Lazy-load config to avoid circular dependencies
// Only import config when actually needed, not at module initialization
let configCache: ReturnType<typeof getLoggerConfig> | null = null;
const getConfig = (): ReturnType<typeof getLoggerConfig> => {
  if (!configCache) {
    configCache = getLoggerConfig();
  }
  return configCache;
};

// Initialize logger with environment-based config (no circular dependency)
const loggerConfig = getLoggerConfig();
const logger = winston.createLogger({
  level: loggerConfig.level,
  format: combine(
    ...commonFormats,
    loggerConfig.format === 'json' ? json() : devFormat
  ),
  defaultMeta: {
    service: 'galx-api',
    environment: loggerConfig.nodeEnv,
  },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format:
        loggerConfig.nodeEnv === 'development'
          ? combine(colorize(), ...commonFormats, devFormat)
          : combine(...commonFormats, json()),
    }),
  ],
});

// In production, also log to files
// Use lazy config check to avoid importing config module
if (loggerConfig.nodeEnv === 'production') {
  logger.add(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: combine(...commonFormats, json()),
    })
  );
  
  logger.add(
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: combine(...commonFormats, json()),
    })
  );
}

/**
 * Update logger configuration dynamically
 * This allows the logger to sync with config after initialization
 * Call this after config module is fully loaded to ensure consistency
 */
export const syncLoggerConfig = () => {
  try {
    // Dynamically import config only when explicitly requested
    // This breaks the circular dependency at module initialization time
    import('../../infrastructure/config').then(({ config }) => {
      logger.level = config.logging.level;
      logger.defaultMeta = {
        ...logger.defaultMeta,
        environment: config.nodeEnv,
      };
    }).catch(() => {
      // Silently fail if config is not available yet
      // Logger will continue using environment-based config
    });
  } catch {
    // Ignore errors during sync - logger will use env-based config
  }
};

export default logger;
