import winston from 'winston';
import { config } from '../../infrastructure/config';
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

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level,
  format: combine(...commonFormats, config.logging.format === 'json' ? json() : devFormat),
  defaultMeta: { service: 'gal-x-api', environment: config.nodeEnv },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format:
        config.nodeEnv === 'development'
          ? combine(colorize(), ...commonFormats, devFormat)
          : combine(...commonFormats, json()),
    }),
  ],
});

// In production, also log to files
if (config.nodeEnv === 'production') {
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

export default logger;
