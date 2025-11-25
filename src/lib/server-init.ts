/**
 * Server Initialization for Next.js
 * Handles background jobs, schedulers, and database initialization
 * This runs once when the Next.js server starts
 * 
 * Migrated to use Next.js server structure
 */

// Import from server directory (will be migrated gradually)
import { UserDesignService } from '@server/domains/designs/services/userDesignService';
import { OrderService } from '@server/domains/orders/services/orderService';
import { initializeMarketplaceTables } from '@server/domains/marketplace/database/initializeTables';
import { DropScheduler } from '@server/domains/drops/services/dropScheduler';
import logger from '@server/shared/utils/logger';

let initialized = false;
let initializationPromise: Promise<void> | null = null;

/**
 * Initialize server-side services
 * This should be called once when the Next.js server starts
 */
export async function initializeServer(): Promise<void> {
  // Prevent multiple initializations
  if (initialized) {
    return;
  }

  // If initialization is in progress, wait for it
  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    try {
      logger.info('Initializing Next.js server services...');

      // Initialize database tables
      await Promise.allSettled([
        UserDesignService.initializeTable().catch((error) => {
          logger.warn('Failed to initialize user design tables', { error: error?.message });
        }),
        initializeMarketplaceTables().catch((error) => {
          logger.warn('Failed to initialize marketplace tables', { error: error?.message });
        }),
        OrderService.initializeTable().catch((error) => {
          logger.warn('Failed to initialize order tables', { error: error?.message });
        }),
      ]);

      // Initialize job processors (if needed)
      try {
        const { initializeJobProcessors } = await import('@server/shared/utils/queue/jobs/initialization');
        await initializeJobProcessors();
        logger.info('Job processors initialized');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger.warn('Failed to initialize job processors', { error: errorMessage });
        // Don't fail server startup if job processors fail
      }

      // Start drop scheduler
      try {
        DropScheduler.start();
        logger.info('Drop scheduler started');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger.warn('Failed to start drop scheduler', { error: errorMessage });
      }

      initialized = true;
      logger.info('Server initialization complete');
    } catch (error) {
      logger.error('Server initialization failed', { error });
      throw error;
    }
  })();

  return initializationPromise;
}

/**
 * Cleanup server-side services
 * Called on graceful shutdown
 */
export async function cleanupServer(): Promise<void> {
  if (!initialized) {
    return;
  }

  try {
    logger.info('Cleaning up server services...');

    // Stop drop scheduler
    try {
      DropScheduler.stop();
      logger.info('Drop scheduler stopped');
    } catch (error) {
      logger.warn('Error stopping drop scheduler', { error });
    }

    // Stop job processors
    try {
      const { QueueManager } = await import('@server/shared/utils/queue');
      await QueueManager.stopAll();
      logger.info('Job processors stopped');
    } catch (error) {
      logger.warn('Error stopping job processors', { error });
    }

    // Cleanup services
    try {
      const { cleanupServices } = await import('@server/shared/utils/queue/jobs/initialization');
      await cleanupServices();
      logger.info('Services cleaned up');
    } catch (error) {
      logger.warn('Error cleaning up services', { error });
    }

    initialized = false;
    logger.info('Server cleanup complete');
  } catch (error) {
    logger.error('Server cleanup failed', { error });
  }
}

// Handle graceful shutdown
if (typeof process !== 'undefined') {
  const gracefulShutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    await cleanupServer();
    
    // Give time for cleanup, then exit
    setTimeout(() => {
      process.exit(0);
    }, 5000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

