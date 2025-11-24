/**
 * Marketplace domain exports
 */

export * from './controllers/listingController';
export * from './controllers/sellerController';
export * from './routes';

// Export centralized transaction coordinator and utilities
export { MarketplaceTransactionCoordinator } from './services/transactionCoordinator';
export type { PurchaseTransactionResult, PurchaseValidationResult } from './services/transactionCoordinator';
export { TransactionBuilder } from './services/transactionBuilder';
export { TransactionErrorFactory } from './services/transactionErrors';
export type { SagaStep, SagaStatus, SagaExecutionResult } from './services/sagaOrchestrator';

// Export transaction processing utilities
export { getPurchaseTransactionSteps } from './services/transactionSteps';
export { SagaOrchestrator, SagaBuilder, SagaStatus } from './services/sagaOrchestrator';
export { TransactionStepBuilder } from './services/transactionStepBuilder';
export { createPurchaseValidationRules } from './services/validationRules';
export { handleIdempotency } from './services/idempotencyHandler';
export { TransactionStateManager, TransactionStateBuilder } from './services/transactionState';
export type { TransactionState } from './services/transactionState';

// Export modern services (world-class implementations)
// Use modern namespace to avoid conflicts with legacy code
export * as ModernMarketplace from './modern';

// Legacy exports - kept for backward compatibility
// Prefer using ModernMarketplace namespace for new code
export {
  AdvancedRateLimiter,
  FraudDetectionService,
  CircuitBreakerManager,
  TracingService,
  SearchAutocompleteService,
  RecommendationEngine,
  MarketplaceMessageQueue,
  AnalyticsService,
  ABTestingService,
  HealthCheckService,
  AuditLogger,
} from './services';

// Export events
export { MarketplaceEventPublisher } from './events/marketplaceEventPublisher';
export { initializeMarketplaceEventConsumers } from './events/marketplaceEventConsumers';

// Export initialization
export { initializeMarketplace } from './initialize';

