/**
 * Rarity Service
 * Centralized service for determining avatar rarity
 * Single source of truth for rarity determination logic
 * 
 * Principles:
 * - Single Source of Truth: All rarity logic here
 * - DRY: No duplication of rarity determination
 * - Clear Logic: Simple, understandable rarity rules
 */

import type { TraitCombination } from '../../../../shared/utils/styleFactory/types';
import type { RarityTier } from '../../../../shared/utils/styleFactory/types';
import { RARITY_ORDER } from './constants';
import type { RarityDeterminationInput } from './types';

/**
 * Rarity Service
 * Determines avatar rarity based on trait combinations
 */
export class RarityService {
  /**
   * Determine rarity from trait combination
   * Uses the rarest trait in the combination as the overall rarity
   */
  static determineRarity(input: RarityDeterminationInput): RarityTier {
    const { combination } = input;
    
    // Collect all rarities from traits in the combination
    const rarities: RarityTier[] = [];
    
    Object.values(combination).forEach(trait => {
      if (trait) {
        rarities.push(trait.rarity);
      }
    });
    
    // If no traits, default to common
    if (rarities.length === 0) {
      return 'common';
    }
    
    // Use the rarest trait as the overall rarity
    // Higher index in RARITY_ORDER means rarer
    let maxRarity: RarityTier = 'common';
    let maxIndex = 0;
    
    for (const rarity of rarities) {
      const index = RARITY_ORDER.indexOf(rarity);
      if (index > maxIndex) {
        maxIndex = index;
        maxRarity = rarity;
      }
    }
    
    return maxRarity;
  }

  /**
   * Get rarity index (0 = common, 4 = legendary)
   * Useful for comparisons and sorting
   */
  static getRarityIndex(rarity: RarityTier): number {
    return RARITY_ORDER.indexOf(rarity);
  }

  /**
   * Compare two rarities
   * Returns: -1 if rarity1 < rarity2, 0 if equal, 1 if rarity1 > rarity2
   */
  static compareRarities(rarity1: RarityTier, rarity2: RarityTier): number {
    const index1 = this.getRarityIndex(rarity1);
    const index2 = this.getRarityIndex(rarity2);
    return index1 - index2;
  }

  /**
   * Check if rarity1 is rarer than rarity2
   */
  static isRarer(rarity1: RarityTier, rarity2: RarityTier): boolean {
    return this.compareRarities(rarity1, rarity2) > 0;
  }

  /**
   * Get the rarest rarity from an array
   */
  static getRarest(rarities: RarityTier[]): RarityTier {
    if (rarities.length === 0) {
      return 'common';
    }

    return rarities.reduce((rarest, current) => {
      return this.isRarer(current, rarest) ? current : rarest;
    }, rarities[0]);
  }
}

