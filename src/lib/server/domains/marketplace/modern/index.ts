/**
 * Modern Marketplace Services
 * 
 * World-class marketplace services with complete functionality.
 * Separated from legacy code to avoid collisions.
 * 
 * Import from here for all modern marketplace features.
 */

import { AdvancedRateLimiter } from '../services/rateLimiter';
import { FraudDetectionService } from '../services/fraudDetectionService';
import { CircuitBreakerManager } from '../services/circuitBreaker';
import { TracingService } from '../services/tracing';
import { SearchAutocompleteService } from '../services/searchAutocompleteService';
import { RecommendationEngine } from '../services/recommendationEngine';
import { MarketplaceMessageQueue } from '../services/messageQueue';
import { AnalyticsService } from '../services/analyticsService';
import { ABTestingService } from '../services/abTestingService';
import { HealthCheckService } from '../services/healthCheckService';
import { AuditLogger } from '../services/auditLogger';
import { MarketplaceEventPublisher } from '../events/marketplaceEventPublisher';

// Modern Services - World-Class Implementations
export {
  // Rate Limiting
  AdvancedRateLimiter,
  type RateLimitConfig,
  type RateLimitResult,
} from '../services/rateLimiter';

export {
  // Fraud Detection
  FraudDetectionService,
  type FraudSignals,
  type FraudScore,
} from '../services/fraudDetectionService';

export {
  // Circuit Breaker
  CircuitBreakerManager,
  CircuitBreaker,
  CircuitState,
  type CircuitBreakerConfig,
  type CircuitBreakerStats,
} from '../services/circuitBreaker';

export {
  // Distributed Tracing
  TracingService,
  trace,
  type SpanContext,
  type SpanAttributes,
  type Span,
  type Trace,
} from '../services/tracing';

export {
  // Search Autocomplete
  SearchAutocompleteService,
  type SearchSuggestion,
  type AutocompleteResult,
} from '../services/searchAutocompleteService';

export {
  // Recommendation Engine
  RecommendationEngine,
  type ListingRecommendation,
} from '../services/recommendationEngine';

export {
  // Message Queue
  MarketplaceMessageQueue,
  MarketplaceMessageType,
  type MarketplaceMessage,
} from '../services/messageQueue';

export {
  // Analytics
  AnalyticsService,
  type AnalyticsEvent,
  type KeyMetrics,
  type UserBehaviorAnalysis,
} from '../services/analyticsService';

export {
  // A/B Testing
  ABTestingService,
  type ExperimentConfig,
  type VariantAssignment,
  type ConversionEvent,
  type ExperimentResults,
} from '../services/abTestingService';

export {
  // Health Checks
  HealthCheckService,
  HealthStatus,
  type ServiceHealthCheck,
  type HealthStatusResult,
} from '../services/healthCheckService';

export {
  // Audit Logging
  AuditLogger,
  type AuditLogEntry,
  type AuditLogFilters,
} from '../services/auditLogger';

// Modern Events
export {
  MarketplaceEventPublisher,
} from '../events/marketplaceEventPublisher';

export {
  initializeMarketplaceEventConsumers,
} from '../events/marketplaceEventConsumers';

// Modern Initialization
export {
  initializeMarketplace,
} from '../initialize';

/**
 * Modern Marketplace API
 * 
 * Centralized access to all modern marketplace services
 */
export const ModernMarketplace = {
  // Rate Limiting
  rateLimiter: AdvancedRateLimiter,
  
  // Fraud Detection
  fraudDetection: FraudDetectionService,
  
  // Circuit Breaker
  circuitBreaker: CircuitBreakerManager,
  
  // Tracing
  tracing: TracingService,
  
  // Search
  autocomplete: SearchAutocompleteService,
  
  // Recommendations
  recommendations: RecommendationEngine,
  
  // Message Queue
  messageQueue: MarketplaceMessageQueue,
  
  // Analytics
  analytics: AnalyticsService,
  
  // A/B Testing
  abTesting: ABTestingService,
  
  // Health Checks
  health: HealthCheckService,
  
  // Audit Logging
  audit: AuditLogger,
  
  // Events
  events: MarketplaceEventPublisher,
};
