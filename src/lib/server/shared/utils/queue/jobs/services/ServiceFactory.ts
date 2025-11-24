/**
 * Service Factory
 * Type-safe service factory with lazy loading and dependency management
 * Provides centralized service creation with validation and lifecycle management
 */

import logger from '../../../../utils/logger';
import { ServiceLocator, ServiceNames } from './ServiceLocator';

/**
 * Service factory function type
 */
export type ServiceFactory<T = any> = () => Promise<T> | T;

/**
 * Service registration metadata
 */
export interface ServiceRegistration<T = any> {
  /** Service name (must match ServiceNames) */
  name: string;
  /** Factory function to create the service */
  factory: ServiceFactory<T>;
  /** Optional dependencies (service names that must be registered first) */
  dependencies?: string[];
  /** Optional initialization function called after service is created */
  initialize?: (service: T) => Promise<void> | void;
  /** Optional cleanup function called during shutdown */
  cleanup?: (service: T) => Promise<void> | void;
  /** Service category for organization */
  category?: string;
  /** Service description */
  description?: string;
  /** Whether service is critical (throws on initialization failure) */
  critical?: boolean;
  /** Whether to lazy load (default: false, loads immediately) */
  lazy?: boolean;
}

/**
 * Service Factory Class
 * Manages service creation, lifecycle, and dependency resolution
 */
class ServiceFactoryClass {
  private readonly registrations = new Map<string, ServiceRegistration>();
  private readonly instances = new Map<string, any>();
  private readonly initializationOrder: string[] = [];
  private initialized = false;

  /**
   * Register a service
   */
  register<T = any>(registration: ServiceRegistration<T>): void {
    if (this.registrations.has(registration.name)) {
      logger.warn(`Service "${registration.name}" is already registered, overwriting`);
    }

    this.registrations.set(registration.name, registration);
  }

  /**
   * Register multiple services
   */
  registerAll(registrations: ServiceRegistration[]): void {
    for (const registration of registrations) {
      this.register(registration);
    }
  }

  /**
   * Get service instance (creates if not exists)
   */
  async get<T = any>(name: string): Promise<T> {
    // Check if already instantiated
    if (this.instances.has(name)) {
      return this.instances.get(name) as T;
    }

    // Check if registered
    const registration = this.registrations.get(name);
    if (!registration) {
      throw new Error(`Service "${name}" is not registered`);
    }

    // Resolve dependencies first
    if (registration.dependencies) {
      for (const dep of registration.dependencies) {
        if (!this.instances.has(dep)) {
          await this.get(dep);
        }
      }
    }

    // Create service instance
    try {
      const instance = await registration.factory();
      this.instances.set(name, instance);

      // Register with ServiceLocator
      ServiceLocator.register(name, instance);

      // Run initialization if provided
      if (registration.initialize) {
        await registration.initialize(instance);
      }

      logger.debug(`Service "${name}" created and initialized`, {
        category: registration.category,
      });

      return instance as T;
    } catch (error) {
      const errorMessage = `Failed to create service "${name}"`;
      logger.error(errorMessage, {
        error: error instanceof Error ? error.message : String(error),
        category: registration.category,
      });

      if (registration.critical !== false) {
        throw new Error(errorMessage, { cause: error });
      }

      throw error;
    }
  }

  /**
   * Initialize all non-lazy services
   */
  async initializeAll(): Promise<void> {
    if (this.initialized) {
      logger.warn('Services already initialized');
      return;
    }

    try {
      // Topological sort to resolve dependencies
      const sorted = this.topologicalSort();
      
      // Initialize all non-lazy services
      for (const name of sorted) {
        const registration = this.registrations.get(name);
        if (registration && !registration.lazy) {
          await this.get(name);
          this.initializationOrder.push(name);
        }
      }

      this.initialized = true;
      logger.info('All services initialized', {
        total: this.instances.size,
        order: this.initializationOrder,
      });
    } catch (error) {
      logger.error('Failed to initialize services', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Topological sort for dependency resolution
   */
  private topologicalSort(): string[] {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const result: string[] = [];

    const visit = (name: string): void => {
      if (visiting.has(name)) {
        throw new Error(`Circular dependency detected involving service "${name}"`);
      }
      if (visited.has(name)) {
        return;
      }

      visiting.add(name);
      const registration = this.registrations.get(name);
      if (registration?.dependencies) {
        for (const dep of registration.dependencies) {
          visit(dep);
        }
      }
      visiting.delete(name);
      visited.add(name);
      result.push(name);
    };

    for (const name of this.registrations.keys()) {
      if (!visited.has(name)) {
        visit(name);
      }
    }

    return result;
  }

  /**
   * Cleanup all services
   */
  async cleanup(): Promise<void> {
    // Cleanup in reverse initialization order
    for (let i = this.initializationOrder.length - 1; i >= 0; i--) {
      const name = this.initializationOrder[i];
      const registration = this.registrations.get(name);
      const instance = this.instances.get(name);

      if (registration?.cleanup && instance) {
        try {
          await registration.cleanup(instance);
          logger.debug(`Service "${name}" cleaned up`);
        } catch (error) {
          logger.error(`Failed to cleanup service "${name}"`, {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }
    }

    this.instances.clear();
    this.initializationOrder.length = 0;
    this.initialized = false;
  }

  /**
   * Check if service is registered
   */
  has(name: string): boolean {
    return this.registrations.has(name);
  }

  /**
   * Get all registered service names
   */
  getRegisteredNames(): string[] {
    return Array.from(this.registrations.keys());
  }

  /**
   * Get service registration
   */
  getRegistration(name: string): ServiceRegistration | undefined {
    return this.registrations.get(name);
  }

  /**
   * Clear all registrations
   */
  clear(): void {
    this.registrations.clear();
    this.instances.clear();
    this.initializationOrder.length = 0;
    this.initialized = false;
  }
}

/**
 * Singleton instance
 */
export const ServiceFactory = new ServiceFactoryClass();

