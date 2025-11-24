/**
 * Validation Rules Factory
 * 
 * Centralized factory for creating validation rules.
 * Provides reusable, composable validation logic.
 */

import { PoolClient } from 'pg';
import { LISTING_STATUS, ERROR_MESSAGES } from '../constants';
import { StockService } from './stockService';
import { DropService } from '../../drops/services/dropService';
import { checkExistingPurchase } from './transactionHelpers';
import type { MarketplaceListing, CreditWallet } from '../types';
import type { ValidationRule } from './transactionHelpers';

// ============================================
// Validation Rule Factories
// ============================================

export interface PurchaseValidationContext {
  client: PoolClient;
  listing: MarketplaceListing;
  buyerId: string;
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
}

/**
 * Create validation rules for purchase
 * Centralized factory for all purchase validation rules
 */
export function createPurchaseValidationRules(
  context: PurchaseValidationContext
): ValidationRule[] {
  const { client, listing, buyerId, buyerWallet } = context;

  const rules: ValidationRule[] = [
    // Listing status validation
    {
      check: () => listing.status === LISTING_STATUS.ACTIVE,
      error: ERROR_MESSAGES.LISTING_NOT_ACTIVE,
    },
    
    // Self-purchase validation
    {
      check: () => listing.seller_id !== buyerId,
      error: ERROR_MESSAGES.CANNOT_PURCHASE_OWN_LISTING,
    },
    
    // Stock availability validation
    {
      check: async () => {
        const stockStatus = await StockService.getStockStatus(client, listing.id);
        return !stockStatus.isOutOfStock;
      },
      error: ERROR_MESSAGES.OUT_OF_STOCK,
    },
    
    // Balance validation
    {
      check: () => buyerWallet.balance >= listing.price_credits,
      error: ERROR_MESSAGES.INSUFFICIENT_CREDITS,
    },
    
    // Duplicate purchase validation
    {
      check: async () => !(await checkExistingPurchase(client, listing.id, buyerId)),
      error: ERROR_MESSAGES.ALREADY_PURCHASED,
    },
  ];

  // Add drop-specific validation if applicable
  if (listing.is_drop) {
    rules.push(createDropValidationRule(listing));
  }

  return rules;
}

/**
 * Create drop-specific validation rule
 */
function createDropValidationRule(listing: MarketplaceListing): ValidationRule {
  return {
    check: async () => {
      try {
        const dropInfo = DropService.getDropInfo({
          is_drop: listing.is_drop,
          drop_start_time: listing.drop_start_time,
          drop_end_time: listing.drop_end_time,
          drop_status: listing.drop_status,
          stock_limit: listing.stock_limit,
          stock_available: listing.stock_available,
        });
        DropService.validateDropPurchase(dropInfo);
        return true;
      } catch {
        return false;
      }
    },
    error: 'Drop purchase validation failed',
  };
}

