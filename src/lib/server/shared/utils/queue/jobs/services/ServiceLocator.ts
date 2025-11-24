/**
 * Service Locator
 * Enhanced type-safe dependency injection container
 * Provides centralized service access with validation and type safety
 */

import logger from '../../../../utils/logger';

/**
 * Service registry with enhanced type safety
 */
class ServiceLocatorClass {
  private readonly services = new Map<string, any>();
  private readonly serviceTypes = new Map<string, string>();

  /**
   * Register a service with optional type information
   */
  register<T>(name: string, service: T, type?: string): void {
    if (this.services.has(name)) {
      logger.warn(`Service "${name}" is already registered, overwriting`);
    }
    this.services.set(name, service);
    if (type) {
      this.serviceTypes.set(name, type);
    }
  }

  /**
   * Get a service (type-safe)
   * @throws Error if service is not registered
   */
  get<T>(name: string): T {
    const service = this.services.get(name);
    if (!service) {
      const type = this.serviceTypes.get(name);
      const errorMessage = type
        ? `Service "${name}" (${type}) is not registered`
        : `Service "${name}" is not registered`;
      throw new Error(errorMessage);
    }
    return service as T;
  }

  /**
   * Get a service or return undefined (safe access)
   */
  getOptional<T>(name: string): T | undefined {
    return this.services.get(name) as T | undefined;
  }

  /**
   * Check if a service is registered
   */
  has(name: string): boolean {
    return this.services.has(name);
  }

  /**
   * Get all registered service names
   */
  getRegisteredNames(): string[] {
    return Array.from(this.services.keys());
  }

  /**
   * Get service count
   */
  getServiceCount(): number {
    return this.services.size;
  }

  /**
   * Validate that all required services are registered
   */
  validateRequired(requiredServices: string[]): { missing: string[]; valid: boolean } {
    const missing = requiredServices.filter(name => !this.has(name));
    return {
      missing,
      valid: missing.length === 0,
    };
  }

  /**
   * Clear all services
   */
  clear(): void {
    this.services.clear();
    this.serviceTypes.clear();
  }
}

/**
 * Singleton instance
 */
export const ServiceLocator = new ServiceLocatorClass();

/**
 * Service names (single source of truth)
 */
export const ServiceNames = {
  // Database
  DATABASE_POOL: 'database.pool',
  NEON_DATABASE: 'database.neon',

  // Storage
  BACKBLAZE_SERVICE: 'storage.backblaze',

  // Orders
  ORDER_NOTIFICATION_SERVICE: 'orders.notification',
  ORDER_RECEIPT_SERVICE: 'orders.receipt',
  ORDER_INVOICE_SERVICE: 'orders.invoice',
  ORDER_PACKING_LIST_SERVICE: 'orders.packingList',
  ORDER_SHIPPING_LABEL_SERVICE: 'orders.shippingLabel',
  ORDER_RISK_SERVICE: 'orders.risk',
  ORDER_LINE_ITEMS_SERVICE: 'orders.lineItems',
  ORDER_STATUS_HISTORY_SERVICE: 'orders.statusHistory',
  ORDER_ANALYTICS_SERVICE: 'orders.analytics',
  CHECKOUT_SESSION_SERVICE: 'orders.checkoutSession',

  // Credits
  BATCH_OPERATIONS: 'credits.batchOperations',

  // Drops
  DROP_TRAIT_GENERATION_SERVICE: 'drops.traitGeneration',
  DROP_SERVICE: 'drops.service',
  DROP_ANALYTICS_SERVICE: 'drops.analytics',

  // Gemini/AI
  GEMINI_SERVICE: 'ai.gemini',
  AVATAR_SERVICE: 'ai.avatar',
  AVATAR_MARKET_ANALYTICS: 'ai.marketAnalytics',

  // Marketplace
  LISTING_CACHE_MANAGER: 'marketplace.listingCache',
  AGGREGATE_CACHE_SERVICE: 'marketplace.aggregateCache',
  LISTING_QUERY_SERVICE: 'marketplace.listingQuery',

  // Cache
  ADVANCED_CACHE: 'cache.advanced',

  // Events
  EVENT_HANDLER_REGISTRY: 'events.handlerRegistry',
  DOMAIN_EVENT_TYPE: 'events.domainEventType',
} as const;

