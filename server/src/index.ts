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

// Initialize queue manager with enhanced configuration
const { QueueManager } = await import('./shared/utils/queue');
const { TraitGenerationJobProcessor } = await import('./shared/utils/queue');
const { CardDesignJobProcessor } = await import('./shared/utils/queue/jobs/CardDesignJob');
const { AvatarGenerationJobProcessor } = await import('./shared/utils/queue/jobs/AvatarGenerationJob');
const { WebhookDeliveryJobProcessor } = await import('./shared/utils/queue/jobs/WebhookDeliveryJob');
const { OrderNotificationJobProcessor } = await import('./shared/utils/queue/jobs/OrderNotificationJob');
const { OrderPostCreationJobProcessor } = await import('./shared/utils/queue/jobs/OrderPostCreationJob');
const { EventHandlerJobProcessor } = await import('./shared/utils/queue/jobs/EventHandlerJob');
const { FileUploadJobProcessor } = await import('./shared/utils/queue/jobs/FileUploadJob');
const { DocumentGenerationJobProcessor } = await import('./shared/utils/queue/jobs/DocumentGenerationJob');
const { CreditBatchJobProcessor } = await import('./shared/utils/queue/jobs/CreditBatchJob');
const { MaintenanceJobProcessor } = await import('./shared/utils/queue/jobs/MaintenanceJob');
const { AnalyticsJobProcessor } = await import('./shared/utils/queue/jobs/AnalyticsJob');
const { CacheOperationJobProcessor } = await import('./shared/utils/queue/jobs/CacheOperationJob');
const { JobPriority } = await import('./shared/utils/queue');
const { loggingMiddleware, timingMiddleware, retryTrackingMiddleware } = await import('./shared/utils/queue');
QueueManager.initialize();

// Register trait generation job processor with production-ready settings
const traitGenerationQueue = QueueManager.getQueue('trait-generation', {
  concurrency: 3, // Process 3 jobs concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 10000, // 10 seconds between retries
  retryBackoff: true, // Exponential backoff
  defaultTimeout: 600000, // 10 minutes timeout for trait generation
  rateLimit: {
    max: 10, // Max 10 jobs per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true, // Enable DLQ for failed jobs
  enableMetrics: true, // Enable metrics collection
  circuitBreaker: {
    failureThreshold: 5, // Open circuit after 5 failures
    resetTimeout: 60000, // Try to close after 1 minute
  },
  deduplication: {
    enabled: true, // Enable job deduplication
    ttl: 3600000, // 1 hour TTL for deduplication keys
  },
  maxQueueSize: 1000, // Backpressure: max 1000 pending jobs
});

// Register processor with middleware
traitGenerationQueue.process(
  'trait-generation',
  new TraitGenerationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Trait generation queue initialized with enhanced configuration', {
  concurrency: 3,
  maxAttempts: 3,
  timeout: 600000,
  rateLimit: { max: 10, window: 60000 },
  circuitBreaker: { failureThreshold: 5, resetTimeout: 60000 },
  deduplication: { enabled: true, ttl: 3600000 },
  maxQueueSize: 1000,
  middleware: ['logging', 'timing', 'retryTracking'],
});

// Initialize card design queue
const cardDesignQueue = QueueManager.getQueue('card-design', {
  concurrency: 2, // Process 2 card designs concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 10000, // 10 seconds between retries
  retryBackoff: true, // Exponential backoff
  defaultTimeout: 120000, // 2 minutes timeout for image generation
  rateLimit: {
    max: 20, // Max 20 jobs per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 500,
});

cardDesignQueue.process(
  'card-design',
  new CardDesignJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Card design queue initialized', {
  concurrency: 2,
  maxAttempts: 3,
  timeout: 120000,
  rateLimit: { max: 20, window: 60000 },
});

// Initialize avatar generation queue
const avatarGenerationQueue = QueueManager.getQueue('avatar-generation', {
  concurrency: 2, // Process 2 avatars concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 10000, // 10 seconds between retries
  retryBackoff: true, // Exponential backoff
  defaultTimeout: 120000, // 2 minutes timeout for avatar generation
  rateLimit: {
    max: 20, // Max 20 jobs per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 500,
});

avatarGenerationQueue.process(
  'avatar-generation',
  new AvatarGenerationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Avatar generation queue initialized', {
  concurrency: 2,
  maxAttempts: 3,
  timeout: 120000,
  rateLimit: { max: 20, window: 60000 },
});

// Initialize webhook delivery queue
const webhookDeliveryQueue = QueueManager.getQueue('webhook-delivery', {
  concurrency: 5, // Process 5 webhooks concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 5000, // 5 seconds between retries
  retryBackoff: true, // Exponential backoff
  defaultTimeout: 30000, // 30 seconds timeout
  rateLimit: {
    max: 50, // Max 50 webhooks per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 10, // Open circuit after 10 failures
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 1000,
});

webhookDeliveryQueue.process(
  'webhook-delivery',
  new WebhookDeliveryJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Webhook delivery queue initialized', {
  concurrency: 5,
  maxAttempts: 3,
  timeout: 30000,
  rateLimit: { max: 50, window: 60000 },
});

// Initialize order notifications queue
const orderNotificationsQueue = QueueManager.getQueue('order-notifications', {
  concurrency: 3, // Process 3 notifications concurrently
  maxAttempts: 2, // Retry up to 2 times (notifications are non-critical)
  retryDelay: 3000, // 3 seconds between retries
  retryBackoff: true,
  defaultTimeout: 15000, // 15 seconds timeout
  rateLimit: {
    max: 100, // Max 100 notifications per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: false, // Don't need DLQ for notifications
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 20, // Higher threshold for non-critical operations
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 1800000, // 30 minutes TTL
  },
  maxQueueSize: 2000,
});

orderNotificationsQueue.process(
  'order-notification',
  new OrderNotificationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Order notifications queue initialized', {
  concurrency: 3,
  maxAttempts: 2,
  timeout: 15000,
  rateLimit: { max: 100, window: 60000 },
});

// Initialize order post-creation queue
const orderPostCreationQueue = QueueManager.getQueue('order-post-creation', {
  concurrency: 4, // Process 4 post-creation tasks concurrently
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 5000, // 5 seconds between retries
  retryBackoff: true,
  defaultTimeout: 60000, // 1 minute timeout
  rateLimit: {
    max: 200, // Max 200 tasks per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: false, // Don't need DLQ for post-creation tasks
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 15,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 1000,
});

orderPostCreationQueue.process(
  'order-post-creation',
  new OrderPostCreationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Order post-creation queue initialized', {
  concurrency: 4,
  maxAttempts: 2,
  timeout: 60000,
  rateLimit: { max: 200, window: 60000 },
});

// Initialize event handlers queue
const eventHandlersQueue = QueueManager.getQueue('event-handlers', {
  concurrency: 10, // Process 10 event handlers concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 1000, // 1 second between retries
  retryBackoff: true,
  defaultTimeout: 30000, // 30 seconds timeout
  rateLimit: {
    max: 500, // Max 500 handlers per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 20,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 1800000, // 30 minutes TTL
  },
  maxQueueSize: 5000,
});

eventHandlersQueue.process(
  'event-handler',
  new EventHandlerJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Event handlers queue initialized', {
  concurrency: 10,
  maxAttempts: 3,
  timeout: 30000,
  rateLimit: { max: 500, window: 60000 },
});

// Initialize file upload queue
const fileUploadQueue = QueueManager.getQueue('file-upload', {
  concurrency: 5, // Process 5 uploads concurrently
  maxAttempts: 3, // Retry up to 3 times
  retryDelay: 5000, // 5 seconds between retries
  retryBackoff: true,
  defaultTimeout: 120000, // 2 minutes timeout for large files
  rateLimit: {
    max: 100, // Max 100 uploads per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 10,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 500,
});

fileUploadQueue.process(
  'file-upload',
  new FileUploadJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('File upload queue initialized', {
  concurrency: 5,
  maxAttempts: 3,
  timeout: 120000,
  rateLimit: { max: 100, window: 60000 },
});

// Initialize document generation queue
const documentGenerationQueue = QueueManager.getQueue('document-generation', {
  concurrency: 3, // Process 3 documents concurrently
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 3000, // 3 seconds between retries
  retryBackoff: true,
  defaultTimeout: 60000, // 1 minute timeout
  rateLimit: {
    max: 50, // Max 50 documents per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: false, // Don't need DLQ for documents
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 10,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 1800000, // 30 minutes TTL
  },
  maxQueueSize: 200,
});

documentGenerationQueue.process(
  'document-generation',
  new DocumentGenerationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Document generation queue initialized', {
  concurrency: 3,
  maxAttempts: 2,
  timeout: 60000,
  rateLimit: { max: 50, window: 60000 },
});

// Initialize credit batch operations queue
const creditBatchQueue = QueueManager.getQueue('credit-batch', {
  concurrency: 2, // Process 2 batches concurrently (batches can be large)
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 10000, // 10 seconds between retries
  retryBackoff: true,
  defaultTimeout: 300000, // 5 minutes timeout for large batches
  rateLimit: {
    max: 20, // Max 20 batches per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 5, // Lower threshold for financial operations
    resetTimeout: 120000, // 2 minutes before retry
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 100,
});

creditBatchQueue.process(
  'credit-batch',
  new CreditBatchJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ]
);

logger.info('Credit batch operations queue initialized', {
  concurrency: 2,
  maxAttempts: 2,
  timeout: 300000,
  rateLimit: { max: 20, window: 60000 },
});

// Initialize maintenance queue
const maintenanceQueue = QueueManager.getQueue('maintenance', {
  concurrency: 1, // Process 1 maintenance task at a time (to avoid resource conflicts)
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 30000, // 30 seconds between retries
  retryBackoff: true,
  defaultTimeout: 300000, // 5 minutes timeout for cleanup tasks
  rateLimit: {
    max: 10, // Max 10 tasks per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: true,
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 120000, // 2 minutes
  },
  deduplication: {
    enabled: true,
    ttl: 3600000, // 1 hour TTL
  },
  maxQueueSize: 50,
});

maintenanceQueue.process(
  'maintenance',
  new MaintenanceJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Maintenance queue initialized', {
  concurrency: 1,
  maxAttempts: 2,
  timeout: 300000,
  rateLimit: { max: 10, window: 60000 },
});

// Initialize analytics queue
const analyticsQueue = QueueManager.getQueue('analytics', {
  concurrency: 2, // Process 2 analytics jobs concurrently
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 10000, // 10 seconds between retries
  retryBackoff: true,
  defaultTimeout: 180000, // 3 minutes timeout for heavy analytics queries
  rateLimit: {
    max: 20, // Max 20 analytics jobs per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: false, // Don't need DLQ for analytics
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 10,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 1800000, // 30 minutes TTL
  },
  maxQueueSize: 100,
});

analyticsQueue.process(
  'analytics',
  new AnalyticsJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Analytics queue initialized', {
  concurrency: 2,
  maxAttempts: 2,
  timeout: 180000,
  rateLimit: { max: 20, window: 60000 },
});

// Initialize cache operations queue
const cacheOperationsQueue = QueueManager.getQueue('cache-operations', {
  concurrency: 5, // Process 5 cache operations concurrently
  maxAttempts: 2, // Retry up to 2 times
  retryDelay: 2000, // 2 seconds between retries
  retryBackoff: true,
  defaultTimeout: 30000, // 30 seconds timeout
  rateLimit: {
    max: 100, // Max 100 operations per window
    window: 60000, // 1 minute window
  },
  enableDeadLetterQueue: false, // Don't need DLQ for cache operations
  enableMetrics: true,
  circuitBreaker: {
    failureThreshold: 20,
    resetTimeout: 60000,
  },
  deduplication: {
    enabled: true,
    ttl: 900000, // 15 minutes TTL
  },
  maxQueueSize: 500,
});

cacheOperationsQueue.process(
  'cache-operation',
  new CacheOperationJobProcessor(),
  [
    loggingMiddleware(),
    timingMiddleware(),
  ]
);

logger.info('Cache operations queue initialized', {
  concurrency: 5,
  maxAttempts: 2,
  timeout: 30000,
  rateLimit: { max: 100, window: 60000 },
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
  server.close(async () => {
    logger.info('HTTP server closed');
    
    // Stop all queues
    try {
      await QueueManager.stopAll();
      logger.info('All queues stopped');
    } catch (error) {
      logger.warn('Error stopping queues', { error });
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
