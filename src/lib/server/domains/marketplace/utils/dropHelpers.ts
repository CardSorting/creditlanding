/**
 * Drop Configuration Helpers
 * Centralized logic for handling drop-specific configuration
 */

import { BadRequestError } from '../../../shared/errors';
import { DropService, DropConfig } from '../services/dropService';
import { StockService } from '../services/stockService';
import { validateStockLimit } from './validators';
import { stringifyMetadata } from './database';

export interface DropConfigurationInput {
  isDrop?: boolean;
  dropStartTime?: Date | string;
  dropEndTime?: Date | string | null;
  dropTeaser?: string;
  stockLimit?: number | null;
  collectionName?: string;
  rarity?: string;
  traits?: Array<{ trait_type: string; value: string }>;
}

export interface DropConfigurationResult {
  isDrop: boolean;
  dropStartTime: Date | null;
  dropEndTime: Date | null;
  dropStatus: string | null;
  dropTeaser: string | null;
  dropCollectionName: string | null;
  dropRarity: string | null;
  dropTraits: string | null;
  stockLimit: number | null;
  stockAvailable: number | null;
}

/**
 * Configure drop-specific fields for a listing
 * Returns null if not a drop, otherwise returns drop configuration
 */
export function configureDropFields(
  input: DropConfigurationInput
): DropConfigurationResult {
  const isDrop = input.isDrop === true;

  if (!isDrop) {
    // Regular listing: validate and calculate stock
    validateStockLimit(input.stockLimit);
    const stockLimit = input.stockLimit !== undefined ? input.stockLimit : null;
    const stockAvailable = StockService.calculateInitialStock(stockLimit);

    return {
      isDrop: false,
      dropStartTime: null,
      dropEndTime: null,
      dropStatus: null,
      dropTeaser: null,
      dropCollectionName: null,
      dropRarity: null,
      dropTraits: null,
      stockLimit,
      stockAvailable,
    };
  }

  // Drop-specific validation
  if (!input.dropStartTime) {
    throw new BadRequestError('dropStartTime is required for drops');
  }

  if (!input.stockLimit || input.stockLimit < 1) {
    throw new BadRequestError('Stock limit is required for drops (minimum 1)');
  }

  // Parse dates
  const dropStartTime = input.dropStartTime instanceof Date
    ? input.dropStartTime
    : new Date(input.dropStartTime);

  const dropEndTime = input.dropEndTime
    ? (input.dropEndTime instanceof Date ? input.dropEndTime : new Date(input.dropEndTime))
    : null;

  // Validate drop configuration
  DropService.validateDropConfig({
    dropStartTime,
    dropEndTime,
    stockLimit: input.stockLimit,
    dropTeaser: input.dropTeaser,
  });

  // Calculate drop status
  const stockAvailable = input.stockLimit;
  const dropStatus = DropService.calculateDropStatus(
    dropStartTime,
    dropEndTime,
    stockAvailable,
    input.stockLimit
  );

  // Process NFT-style metadata
  const dropCollectionName = input.collectionName || null;
  const dropRarity = input.rarity || null;
  const dropTraits = input.traits && Array.isArray(input.traits) && input.traits.length > 0
    ? stringifyMetadata(input.traits)
    : null;

  return {
    isDrop: true,
    dropStartTime,
    dropEndTime,
    dropStatus,
    dropTeaser: input.dropTeaser || null,
    dropCollectionName,
    dropRarity,
    dropTraits,
    stockLimit: input.stockLimit,
    stockAvailable,
  };
}

/**
 * Validate drop creation input
 */
export function validateDropCreationInput(input: DropConfigurationInput): void {
  if (input.isDrop) {
    if (!input.dropStartTime) {
      throw new BadRequestError('dropStartTime is required for drops');
    }
    if (!input.stockLimit || input.stockLimit < 1) {
      throw new BadRequestError('Stock limit is required for drops (minimum 1)');
    }
  }
}

