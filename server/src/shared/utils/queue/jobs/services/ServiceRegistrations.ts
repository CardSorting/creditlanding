/**
 * Service Registrations
 * Centralized service registration metadata
 * Single source of truth for all service definitions
 */

import { ServiceRegistration } from './ServiceFactory';
import { ServiceNames } from './ServiceLocator';
import { ServiceLocator } from './ServiceLocator';

/**
 * All service registrations
 * Organized by category for better maintainability
 */
export const ServiceRegistrations: ServiceRegistration[] = [
  // Database Services
  {
    name: ServiceNames.NEON_DATABASE,
    category: 'database',
    description: 'Neon database connection',
    factory: async () => {
      const { neonDatabase } = await import('../../../../infrastructure/database/neonDatabase');
      return neonDatabase;
    },
  },
  {
    name: ServiceNames.DATABASE_POOL,
    category: 'database',
    description: 'Database connection pool',
    dependencies: [ServiceNames.NEON_DATABASE],
    factory: async () => {
      const db = ServiceLocator.get(ServiceNames.NEON_DATABASE);
      return db.getPool();
    },
  },

  // Storage Services
  {
    name: ServiceNames.BACKBLAZE_SERVICE,
    category: 'storage',
    description: 'Backblaze storage service',
    factory: async () => {
      const { BackblazeService } = await import('../../../../infrastructure/storage/backblazeService');
      return BackblazeService;
    },
  },

  // Order Services
  {
    name: ServiceNames.ORDER_NOTIFICATION_SERVICE,
    category: 'orders',
    description: 'Order notification service',
    factory: async () => {
      const { OrderNotificationService } = await import('../../../../domains/orders/services/orderNotificationService');
      return OrderNotificationService;
    },
  },
  {
    name: ServiceNames.ORDER_RECEIPT_SERVICE,
    category: 'orders',
    description: 'Order receipt generation service',
    factory: async () => {
      const { OrderReceiptService } = await import('../../../../domains/orders/services/orderReceiptService');
      return OrderReceiptService;
    },
  },
  {
    name: ServiceNames.ORDER_INVOICE_SERVICE,
    category: 'orders',
    description: 'Order invoice generation service',
    factory: async () => {
      const { OrderInvoiceService } = await import('../../../../domains/orders/services/orderInvoiceService');
      return OrderInvoiceService;
    },
  },
  {
    name: ServiceNames.ORDER_PACKING_LIST_SERVICE,
    category: 'orders',
    description: 'Order packing list generation service',
    factory: async () => {
      const { OrderPackingListService } = await import('../../../../domains/orders/services/orderPackingListService');
      return OrderPackingListService;
    },
  },
  {
    name: ServiceNames.ORDER_SHIPPING_LABEL_SERVICE,
    category: 'orders',
    description: 'Order shipping label generation service',
    factory: async () => {
      const { OrderShippingLabelService } = await import('../../../../domains/orders/services/orderShippingLabelService');
      return OrderShippingLabelService;
    },
  },
  {
    name: ServiceNames.ORDER_RISK_SERVICE,
    category: 'orders',
    description: 'Order risk assessment service',
    factory: async () => {
      const { OrderRiskService } = await import('../../../../domains/orders/services/orderRiskService');
      return OrderRiskService;
    },
  },
  {
    name: ServiceNames.ORDER_LINE_ITEMS_SERVICE,
    category: 'orders',
    description: 'Order line items service',
    factory: async () => {
      const { OrderLineItemsService } = await import('../../../../domains/orders/services/orderLineItemsService');
      return OrderLineItemsService;
    },
  },
  {
    name: ServiceNames.ORDER_STATUS_HISTORY_SERVICE,
    category: 'orders',
    description: 'Order status history service',
    factory: async () => {
      const { OrderStatusHistoryService } = await import('../../../../domains/orders/services/orderStatusHistoryService');
      return OrderStatusHistoryService;
    },
  },
  {
    name: ServiceNames.CHECKOUT_SESSION_SERVICE,
    category: 'orders',
    description: 'Checkout session service',
    factory: async () => {
      const { CheckoutSessionService } = await import('../../../../domains/orders/services/checkoutSessionService');
      return CheckoutSessionService;
    },
  },
  {
    name: ServiceNames.ORDER_ANALYTICS_SERVICE,
    category: 'orders',
    description: 'Order analytics service',
    factory: async () => {
      const { OrderAnalyticsService } = await import('../../../../domains/orders/services/orderAnalyticsService');
      return OrderAnalyticsService;
    },
  },

  // Credits Services
  {
    name: ServiceNames.BATCH_OPERATIONS,
    category: 'credits',
    description: 'Credit batch operations service',
    factory: async () => {
      const { BatchOperations } = await import('../../../../domains/credits/services/batchOperations');
      return BatchOperations;
    },
  },

  // Drops Services
  {
    name: ServiceNames.DROP_TRAIT_GENERATION_SERVICE,
    category: 'drops',
    description: 'Drop trait generation service',
    factory: async () => {
      const { DropTraitGenerationService } = await import('../../../../domains/drops/services/dropTraitGenerationService');
      return DropTraitGenerationService;
    },
  },
  {
    name: ServiceNames.DROP_SERVICE,
    category: 'drops',
    description: 'Drop service',
    factory: async () => {
      const { DropService } = await import('../../../../domains/drops/services/dropService');
      return DropService;
    },
  },
  {
    name: ServiceNames.DROP_ANALYTICS_SERVICE,
    category: 'drops',
    description: 'Drop analytics service',
    factory: async () => {
      const { DropAnalyticsService } = await import('../../../../domains/drops/services/dropAnalyticsService');
      return DropAnalyticsService;
    },
  },

  // AI Services
  {
    name: ServiceNames.GEMINI_SERVICE,
    category: 'ai',
    description: 'Gemini AI service',
    factory: async () => {
      const { GeminiService } = await import('../../../../domains/gemini/services/geminiService');
      return GeminiService;
    },
  },
  {
    name: ServiceNames.AVATAR_SERVICE,
    category: 'ai',
    description: 'Avatar generation service',
    factory: async () => {
      const { AvatarService } = await import('../../../../domains/gemini/services/avatarService');
      return AvatarService;
    },
  },
  {
    name: ServiceNames.AVATAR_MARKET_ANALYTICS,
    category: 'ai',
    description: 'Avatar market analytics service',
    factory: async () => {
      const { AvatarMarketAnalytics } = await import('../../../../domains/gemini/services/avatarMarketAnalytics');
      return AvatarMarketAnalytics;
    },
  },

  // Marketplace Services
  {
    name: ServiceNames.LISTING_CACHE_MANAGER,
    category: 'marketplace',
    description: 'Listing cache manager',
    factory: async () => {
      const { ListingCacheManager } = await import('../../../../domains/marketplace/cache/listingCacheManager');
      return ListingCacheManager;
    },
  },
  {
    name: ServiceNames.AGGREGATE_CACHE_SERVICE,
    category: 'marketplace',
    description: 'Aggregate cache service',
    factory: async () => {
      const { AggregateCacheService } = await import('../../../../domains/marketplace/cache/aggregateCacheService');
      return AggregateCacheService;
    },
  },
  {
    name: ServiceNames.LISTING_QUERY_SERVICE,
    category: 'marketplace',
    description: 'Listing query service',
    factory: async () => {
      const { ListingQueryService } = await import('../../../../domains/marketplace/services/listingQueryService');
      return ListingQueryService;
    },
  },

  // Cache Services
  {
    name: ServiceNames.ADVANCED_CACHE,
    category: 'cache',
    description: 'Advanced cache service',
    factory: async () => {
      const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
      return advancedCache;
    },
  },

  // Event Services
  {
    name: ServiceNames.EVENT_HANDLER_REGISTRY,
    category: 'events',
    description: 'Event handler registry',
    factory: async () => {
      const { eventHandlerRegistry } = await import('../../../../shared/events/event-handlers');
      return eventHandlerRegistry;
    },
  },
  {
    name: ServiceNames.DOMAIN_EVENT_TYPE,
    category: 'events',
    description: 'Domain event type definitions',
    factory: async () => {
      const { DomainEventType } = await import('../../../../shared/events/event-emitter');
      return DomainEventType;
    },
  },
];

