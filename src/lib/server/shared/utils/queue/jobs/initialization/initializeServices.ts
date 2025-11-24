/**
 * Service Initialization
 * Modern, centralized initialization using Service Factory pattern
 * Provides dependency resolution, lifecycle management, and validation
 */

import { ServiceFactory } from '../services/ServiceFactory';
import { ServiceRegistrations } from '../services/ServiceRegistrations';
import { ServiceLocator, ServiceNames } from '../services/ServiceLocator';
import logger from '../../../../utils/logger';

/**
 * Initialize all services for job processors
 * Uses Service Factory for automatic dependency resolution and lifecycle management
 */
export async function initializeServices(): Promise<void> {
  try {
    // Register all service definitions
    ServiceFactory.registerAll(ServiceRegistrations);

    // Initialize all services (resolves dependencies automatically)
    await ServiceFactory.initializeAll();

    // Validate critical services are registered
    const criticalServices = [
      ServiceNames.NEON_DATABASE,
      ServiceNames.DATABASE_POOL,
      ServiceNames.BACKBLAZE_SERVICE,
    ];

    const validation = ServiceLocator.validateRequired(criticalServices);
    if (!validation.valid) {
      throw new Error(`Missing critical services: ${validation.missing.join(', ')}`);
    }

    logger.info('All services initialized successfully', {
      totalServices: ServiceLocator.getServiceCount(),
      registeredServices: ServiceLocator.getRegisteredNames(),
    });
  } catch (error) {
    logger.error('Failed to initialize services', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    throw error;
  }
}

/**
 * Cleanup all services (for graceful shutdown)
 */
export async function cleanupServices(): Promise<void> {
  try {
    await ServiceFactory.cleanup();
    ServiceLocator.clear();
    logger.info('All services cleaned up');
  } catch (error) {
    logger.error('Error during service cleanup', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

