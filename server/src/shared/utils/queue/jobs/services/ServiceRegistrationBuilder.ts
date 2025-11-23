/**
 * Service Registration Builder
 * Declarative builder for service registrations
 * Eliminates boilerplate and provides single source of truth
 */

import { ServiceRegistration } from './ServiceFactory';
import { ServiceNames } from './ServiceLocator';
import { ServiceLocator } from './ServiceLocator';
import { getServiceExport } from './DynamicImportHelper';

/**
 * Service module configuration
 * Maps service names to their module paths and export names
 */
export interface ServiceModuleConfig {
  /** Module path (relative to this file) - required if customFactory not provided */
  modulePath?: string;
  /** Export name (if not provided, uses default export) */
  exportName?: string;
  /** Service category */
  category: string;
  /** Service description */
  description: string;
  /** Dependencies (service names) */
  dependencies?: string[];
  /** Whether service is critical */
  critical?: boolean;
  /** Whether to lazy load */
  lazy?: boolean;
  /** Custom factory function (overrides modulePath/exportName) */
  customFactory?: () => Promise<any>;
}

/**
 * Service module registry
 * Single source of truth for all service module configurations
 */
export const ServiceModuleRegistry: Record<string, ServiceModuleConfig> = {
  // Database Services
  [ServiceNames.NEON_DATABASE]: {
    modulePath: '../../../../infrastructure/database/neonDatabase',
    exportName: 'neonDatabase',
    category: 'database',
    description: 'Neon database connection',
  },
  [ServiceNames.DATABASE_POOL]: {
    category: 'database',
    description: 'Database connection pool',
    dependencies: [ServiceNames.NEON_DATABASE],
    customFactory: async () => {
      const db = ServiceLocator.get<{ getPool: () => any }>(ServiceNames.NEON_DATABASE);
      return db.getPool();
    },
  },

  // Storage Services
  [ServiceNames.BACKBLAZE_SERVICE]: {
    modulePath: '../../../../infrastructure/storage/backblazeService',
    exportName: 'BackblazeService',
    category: 'storage',
    description: 'Backblaze storage service',
  },

  // Order Services
  [ServiceNames.ORDER_NOTIFICATION_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderNotificationService',
    exportName: 'OrderNotificationService',
    category: 'orders',
    description: 'Order notification service',
  },
  [ServiceNames.ORDER_RECEIPT_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderReceiptService',
    exportName: 'OrderReceiptService',
    category: 'orders',
    description: 'Order receipt generation service',
  },
  [ServiceNames.ORDER_INVOICE_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderInvoiceService',
    exportName: 'OrderInvoiceService',
    category: 'orders',
    description: 'Order invoice generation service',
  },
  [ServiceNames.ORDER_PACKING_LIST_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderPackingListService',
    exportName: 'OrderPackingListService',
    category: 'orders',
    description: 'Order packing list generation service',
  },
  [ServiceNames.ORDER_SHIPPING_LABEL_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderShippingLabelService',
    exportName: 'OrderShippingLabelService',
    category: 'orders',
    description: 'Order shipping label generation service',
  },
  [ServiceNames.ORDER_RISK_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderRiskService',
    exportName: 'OrderRiskService',
    category: 'orders',
    description: 'Order risk assessment service',
  },
  [ServiceNames.ORDER_LINE_ITEMS_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderLineItemsService',
    exportName: 'OrderLineItemsService',
    category: 'orders',
    description: 'Order line items service',
  },
  [ServiceNames.ORDER_STATUS_HISTORY_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderStatusHistoryService',
    exportName: 'OrderStatusHistoryService',
    category: 'orders',
    description: 'Order status history service',
  },
  [ServiceNames.CHECKOUT_SESSION_SERVICE]: {
    modulePath: '../../../../domains/orders/services/checkoutSessionService',
    exportName: 'CheckoutSessionService',
    category: 'orders',
    description: 'Checkout session service',
  },
  [ServiceNames.ORDER_ANALYTICS_SERVICE]: {
    modulePath: '../../../../domains/orders/services/orderAnalyticsService',
    exportName: 'OrderAnalyticsService',
    category: 'orders',
    description: 'Order analytics service',
  },

  // Credits Services
  [ServiceNames.BATCH_OPERATIONS]: {
    modulePath: '../../../../domains/credits/services/batchOperations',
    exportName: 'BatchOperations',
    category: 'credits',
    description: 'Credit batch operations service',
  },

  // Drops Services
  [ServiceNames.DROP_TRAIT_GENERATION_SERVICE]: {
    modulePath: '../../../../domains/drops/services/dropTraitGenerationService',
    exportName: 'DropTraitGenerationService',
    category: 'drops',
    description: 'Drop trait generation service',
  },
  [ServiceNames.DROP_SERVICE]: {
    modulePath: '../../../../domains/drops/services/dropService',
    exportName: 'DropService',
    category: 'drops',
    description: 'Drop service',
  },
  [ServiceNames.DROP_ANALYTICS_SERVICE]: {
    modulePath: '../../../../domains/drops/services/dropAnalyticsService',
    exportName: 'DropAnalyticsService',
    category: 'drops',
    description: 'Drop analytics service',
  },

  // AI Services
  [ServiceNames.GEMINI_SERVICE]: {
    modulePath: '../../../../domains/gemini/services/geminiService',
    exportName: 'GeminiService',
    category: 'ai',
    description: 'Gemini AI service',
  },
  [ServiceNames.AVATAR_SERVICE]: {
    modulePath: '../../../../domains/gemini/services/avatarService',
    exportName: 'AvatarService',
    category: 'ai',
    description: 'Avatar generation service',
  },
  [ServiceNames.AVATAR_MARKET_ANALYTICS]: {
    modulePath: '../../../../domains/gemini/services/avatarMarketAnalytics',
    exportName: 'AvatarMarketAnalytics',
    category: 'ai',
    description: 'Avatar market analytics service',
  },

  // Marketplace Services
  [ServiceNames.LISTING_CACHE_MANAGER]: {
    modulePath: '../../../../domains/marketplace/cache/listingCacheManager',
    exportName: 'ListingCacheManager',
    category: 'marketplace',
    description: 'Listing cache manager',
  },
  [ServiceNames.AGGREGATE_CACHE_SERVICE]: {
    modulePath: '../../../../domains/marketplace/cache/aggregateCacheService',
    exportName: 'AggregateCacheService',
    category: 'marketplace',
    description: 'Aggregate cache service',
  },
  [ServiceNames.LISTING_QUERY_SERVICE]: {
    modulePath: '../../../../domains/marketplace/services/listingQueryService',
    exportName: 'ListingQueryService',
    category: 'marketplace',
    description: 'Listing query service',
  },

  // Cache Services
  [ServiceNames.ADVANCED_CACHE]: {
    modulePath: '../../../../shared/cache/advanced-cache',
    exportName: 'advancedCache',
    category: 'cache',
    description: 'Advanced cache service',
  },

  // Event Services
  [ServiceNames.EVENT_HANDLER_REGISTRY]: {
    modulePath: '../../../../shared/events/event-handlers',
    exportName: 'eventHandlerRegistry',
    category: 'events',
    description: 'Event handler registry',
  },
  [ServiceNames.DOMAIN_EVENT_TYPE]: {
    modulePath: '../../../../shared/events/event-emitter',
    exportName: 'DomainEventType',
    category: 'events',
    description: 'Domain event type definitions',
  },
};

/**
 * Build a service registration from configuration
 */
export function buildServiceRegistration(
  serviceName: string,
  config: ServiceModuleConfig
): ServiceRegistration {
  return {
    name: serviceName,
    category: config.category,
    description: config.description,
    dependencies: config.dependencies,
    critical: config.critical,
    lazy: config.lazy,
    factory: config.customFactory || (async () => {
      if (!config.modulePath) {
        throw new Error(`Service "${serviceName}" requires either modulePath or customFactory`);
      }
      return await getServiceExport<any>(config.modulePath, config.exportName);
    }),
  };
}

/**
 * Build all service registrations from registry
 */
export function buildAllServiceRegistrations(): ServiceRegistration[] {
  return Object.entries(ServiceModuleRegistry).map(([serviceName, config]) =>
    buildServiceRegistration(serviceName, config)
  );
}

