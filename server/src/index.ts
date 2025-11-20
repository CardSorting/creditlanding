import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import apiRoutes from './routes/api';
import { errorHandler } from './middleware/errorHandler';
import { requestId } from './middleware/requestId';
import { requestLogger } from './middleware/logger';
import { requestContextMiddleware } from './middleware/requestContext';
import { normalizeQueryParams, enforceJsonBody, attachApiVersion } from './middleware/security';
import { attachAuthenticatedUser } from './middleware/auth';
import { config } from './config';
import logger from './utils/logger';
import { ApiResponseHelper } from './utils/response';
import { UserDesignService } from './services/userDesignService';
import { MarketplaceService } from './services/marketplaceService';

const app = express();

// Hide framework details
app.disable('x-powered-by');

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: config.nodeEnv === 'production' ? undefined : false,
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Request-ID',
    'X-API-Version',
    'X-Client-Version',
    'X-Client-Name',
    'x-user-id',
    'x-user-role',
    'x-user-email',
  ],
  exposedHeaders: ['X-Request-ID', 'X-API-Version'],
}));

// Normalize and protect query params early
app.use(normalizeQueryParams);

// Enforce JSON/form bodies on mutating routes to reduce parsing ambiguity
app.use(enforceJsonBody);

// Compression middleware
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request ID middleware (must be before logger)
app.use(requestId);

// Attach user context from headers for RBAC and tracing
app.use(attachAuthenticatedUser);

// Request context middleware to provide correlation ids throughout async calls
app.use(requestContextMiddleware);

// Request logging middleware
app.use(requestLogger);

// Expose API version for clients
app.use(attachApiVersion);

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
  ApiResponseHelper.success(res, {
    message: 'GAL-X Backend API',
    version: config.api.version,
    documentation: '/api',
    environment: config.nodeEnv,
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  ApiResponseHelper.error(res, 'NOT_FOUND', 'Route not found', 404);
});

// Global error handler (must be last)
app.use(errorHandler);

// Initialize database tables on startup
UserDesignService.initializeTable().catch((error) => {
  logger.warn('Failed to initialize database tables', { error: error?.message });
});
MarketplaceService.initializeTables().catch((error) => {
  logger.warn('Failed to initialize marketplace tables', { error: error?.message });
});

// Start server
const server = app.listen(config.port, () => {
  logger.info('Server started', {
    port: config.port,
    environment: config.nodeEnv,
    apiVersion: config.api.version,
  });
});

// Graceful shutdown
let isShuttingDown = false;

const gracefulShutdown = (signal: string) => {
  if (isShuttingDown) {
    logger.warn('Shutdown already in progress, forcing exit...');
    process.exit(1);
    return;
  }

  isShuttingDown = true;
  logger.info(`Received ${signal}, shutting down gracefully...`);
  
  // Stop accepting new connections
  server.close(() => {
    logger.info('HTTP server closed');
    
    // Close database connections if any
    // Add any other cleanup tasks here
    
    logger.info('Cleanup complete, exiting...');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Promise Rejection', { error: reason });
  throw reason;
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', { error });
  process.exit(1);
});

export default app;
