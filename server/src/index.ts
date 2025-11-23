import express, { Request, Response } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import apiRoutes from './routes/api';
import {
  errorHandler,
  requestId,
  requestLogger,
  requestContextMiddleware,
  normalizeQueryParams,
  enforceJsonBody,
  attachApiVersion,
  attachAuthenticatedUser,
} from './shared/middleware';
import {
  setupCors,
  corsErrorHandler,
  corsHealthCheck,
} from './shared/middleware/cors';
import { config } from './infrastructure/config';
import logger, { syncLoggerConfig } from './shared/utils/logger';
import { ApiResponseHelper } from './shared/utils/response';

// Sync logger configuration with config module after it's loaded
// This ensures logger uses the same settings as config while avoiding circular dependencies
syncLoggerConfig();
import { UserDesignService } from './domains/designs/services/userDesignService';
import { MarketplaceService } from './domains/marketplace/services/marketplaceService';
import { OrderService } from './domains/orders/services/orderService';
import { setupSwagger } from './infrastructure/api-docs/swagger';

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

// Enhanced CORS configuration with validation and logging
app.use(setupCors());

// CORS error handler (must be after CORS middleware)
app.use(corsErrorHandler);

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

// Swagger UI documentation (before API routes to avoid rate limiting)
const swaggerRouter = express.Router();
setupSwagger(swaggerRouter);
app.use('/', swaggerRouter);

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
  ApiResponseHelper.success(res, {
    message: 'GALX Backend API',
    version: config.api.version,
    documentation: '/api-docs',
    apiSpec: '/api-docs.json',
    environment: config.nodeEnv,
  });
});

// CORS health check endpoint (development only)
if (config.nodeEnv !== 'production') {
  app.get('/api/cors/health', corsHealthCheck);
}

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
OrderService.initializeTable().catch((error) => {
  logger.warn('Failed to initialize order tables', { error: error?.message });
});

// Initialize all job processors (centralized initialization)
const { initializeJobProcessors } = await import('./shared/utils/queue/jobs/initialization');
await initializeJobProcessors();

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
  server.close(async () => {
    logger.info('HTTP server closed');
    
    // Stop all queues
    try {
      const { QueueManager } = await import('./shared/utils/queue');
      await QueueManager.stopAll();
      logger.info('All queues stopped');
    } catch (error) {
      logger.warn('Error stopping queues', { error });
    }

    // Cleanup services
    try {
      const { cleanupServices } = await import('./shared/utils/queue/jobs/initialization');
      await cleanupServices();
      logger.info('All services cleaned up');
    } catch (error) {
      logger.warn('Error cleaning up services', { error });
    }
    
    // Close database connections
    try {
      const { disconnectPrisma } = await import('./infrastructure/database/prisma');
      await disconnectPrisma();
      logger.info('Database connections closed');
    } catch (error) {
      logger.warn('Error closing database connections', { error });
    }
    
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
