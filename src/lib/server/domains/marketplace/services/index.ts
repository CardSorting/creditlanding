/**
 * Marketplace Services Index
 * 
 * Centralized exports for all marketplace services and utilities.
 * 
 * NOTE: Modern services (world-class implementations) are exported here
 * but should be imported via ModernMarketplace namespace to avoid conflicts.
 */

// ============================================
// Core Domain Services (Legacy-Compatible)
// ============================================
export * from './listingService';
export * from './listingQueryService';
export * from './purchaseService';
export * from './walletService';
export * from './tagService';
export * from './stockService';
export * from './dropService';
export * from './resellValidationService';
export * from './searchQueryTrackingService';
export * from './transactionCoordinator';

// ============================================
// Modern World-Class Services
// ============================================
// These are also available via ModernMarketplace namespace
// Prefer: import { ModernMarketplace } from '../domains/marketplace'
export * from './rateLimiter';
export * from './fraudDetectionService';
export * from './circuitBreaker';
export * from './tracing';
export * from './searchAutocompleteService';
export * from './recommendationEngine';
export * from './messageQueue';
export * from './analyticsService';
export * from './abTestingService';
export * from './healthCheckService';
export * from './auditLogger';

// Events
export * from '../events/marketplaceEventPublisher';
export * from '../events/marketplaceEventConsumers';

