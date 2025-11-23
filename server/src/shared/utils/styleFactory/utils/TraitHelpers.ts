/**
 * Trait Helper Utilities
 * Centralized utility functions for trait operations
 */

import { Trait, TraitCategory, RarityTier, RarityDistribution } from '../types';
import { DEFAULT_RARITY_DISTRIBUTION, RARITY_TIERS } from '../config/StyleConfig';

/**
 * Calculate rarity distribution counts from percentages
 */
export function calculateDistributionCounts(
  stockLimit: number,
  distribution: RarityDistribution = DEFAULT_RARITY_DISTRIBUTION
): Record<RarityTier, number> {
  const counts: Record<RarityTier, number> = {
    common: Math.floor(stockLimit * distribution.common),
    uncommon: Math.floor(stockLimit * distribution.uncommon),
    rare: Math.floor(stockLimit * distribution.rare),
    epic: Math.floor(stockLimit * distribution.epic),
    legendary: Math.floor(stockLimit * distribution.legendary),
  };
  
  // Adjust for rounding - add remainder to common
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const remainder = stockLimit - total;
  counts.common += remainder;
  
  return counts;
}

/**
 * Get unique key for trait combination
 */
export function getCombinationKey(combination: {
  background?: Trait;
  eyes?: Trait;
  expression?: Trait;
  clothing?: Trait;
  accessories?: Trait;
  specialEffects?: Trait;
}): string {
  const parts: string[] = [];
  
  const categories: TraitCategory[] = [
    'background',
    'eyes',
    'expression',
    'clothing',
    'accessories',
    'specialEffects',
  ];
  
  for (const category of categories) {
    const trait = combination[category];
    if (trait) {
      parts.push(`${category}:${trait.id}`);
    }
  }
  
  return parts.join('|');
}

/**
 * Weighted random selection from traits
 */
export function weightedRandomSelect(traits: Trait[]): Trait {
  if (traits.length === 0) {
    throw new Error('Cannot select from empty trait array');
  }
  
  // Higher weight for traits with lower frequency (rarer)
  const weights = traits.map(t => 1 / (t.frequency || 1));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < traits.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return traits[i];
    }
  }
  
  return traits[traits.length - 1];
}

/**
 * Shuffle array (Fisher-Yates algorithm)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Get fallback rarity if target rarity has no traits
 */
export function getFallbackRarity(targetRarity: RarityTier): RarityTier {
  const fallbackOrder: RarityTier[] = [
    'uncommon',
    'common',
    'rare',
    'epic',
    'legendary',
  ];
  
  const targetIndex = fallbackOrder.indexOf(targetRarity);
  
  // Return the previous rarity in the order
  if (targetIndex > 0) {
    return fallbackOrder[targetIndex - 1];
  }
  
  // Ultimate fallback
  return 'common';
}

/**
 * Validate rarity distribution percentages
 */
export function validateRarityPercentages(distribution: RarityDistribution): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const total = Object.values(distribution).reduce((sum, val) => sum + val, 0);
  
  if (Math.abs(total - 1.0) > 0.01) {
    errors.push(`Rarity distribution must sum to 1.0, got ${total.toFixed(4)}`);
  }
  
  for (const [tier, percentage] of Object.entries(distribution)) {
    const tierConfig = RARITY_TIERS.find(t => t.tier === tier);
    if (tierConfig) {
      if (percentage < tierConfig.minPercentage) {
        errors.push(
          `${tier} tier is ${percentage.toFixed(2)}% (minimum: ${tierConfig.minPercentage.toFixed(2)}%)`
        );
      }
      if (percentage > tierConfig.maxPercentage) {
        errors.push(
          `${tier} tier is ${percentage.toFixed(2)}% (maximum: ${tierConfig.maxPercentage.toFixed(2)}%)`
        );
      }
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Normalize rarity distribution to sum to 1.0
 */
export function normalizeRarityDistribution(
  distribution: Partial<RarityDistribution>
): RarityDistribution {
  const total = Object.values(distribution).reduce((sum, val) => sum + (val || 0), 0);
  
  if (total === 0) {
    return DEFAULT_RARITY_DISTRIBUTION;
  }
  
  return {
    common: (distribution.common || 0) / total,
    uncommon: (distribution.uncommon || 0) / total,
    rare: (distribution.rare || 0) / total,
    epic: (distribution.epic || 0) / total,
    legendary: (distribution.legendary || 0) / total,
  };
}

