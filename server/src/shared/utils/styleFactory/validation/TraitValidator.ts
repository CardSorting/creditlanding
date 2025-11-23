/**
 * Trait Validator
 * Validates trait definitions and configurations
 */

import { Trait, TraitCategory, RarityTier } from '../types';
import { RARITY_TIERS } from '../config/StyleConfig';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate a trait definition
 */
export function validateTrait(trait: Trait, category: TraitCategory): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!trait.id || trait.id.trim().length === 0) {
    errors.push('Trait ID is required');
  }

  if (!trait.name || trait.name.trim().length === 0) {
    errors.push('Trait name is required');
  }

  if (!trait.prompt || trait.prompt.trim().length === 0) {
    errors.push('Trait prompt is required');
  }

  // Validate rarity tier
  const validRarities: RarityTier[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  if (!validRarities.includes(trait.rarity)) {
    errors.push(`Invalid rarity tier: ${trait.rarity}. Must be one of: ${validRarities.join(', ')}`);
  }

  // Validate frequency
  if (trait.frequency !== undefined && trait.frequency <= 0) {
    errors.push('Trait frequency must be greater than 0');
  }

  // Warnings
  if (trait.prompt.length < 50) {
    warnings.push('Trait prompt is quite short, may not provide enough detail');
  }

  if (trait.prompt.length > 500) {
    warnings.push('Trait prompt is very long, may exceed API limits');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate trait set for a style
 */
export function validateTraitSet(
  traits: { [category in TraitCategory]: Trait[] }
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const categories: TraitCategory[] = [
    'background',
    'eyes',
    'expression',
    'clothing',
    'accessories',
    'specialEffects',
  ];

  // Validate each category
  for (const category of categories) {
    const categoryTraits = traits[category] || [];

    if (categoryTraits.length === 0) {
      warnings.push(`No traits defined for category: ${category}`);
      continue;
    }

    // Validate each trait
    for (const trait of categoryTraits) {
      const result = validateTrait(trait, category);
      if (!result.isValid) {
        errors.push(`[${category}] ${trait.id}: ${result.errors.join(', ')}`);
      }
      warnings.push(...result.warnings.map(w => `[${category}] ${trait.id}: ${w}`));
    }

    // Check rarity distribution
    const rarityCounts: Record<RarityTier, number> = {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    };

    for (const trait of categoryTraits) {
      rarityCounts[trait.rarity]++;
    }

    const total = categoryTraits.length;
    for (const [tier, count] of Object.entries(rarityCounts)) {
      const percentage = count / total;
      const tierConfig = RARITY_TIERS.find(t => t.tier === tier);
      
      if (tierConfig) {
        if (percentage < tierConfig.minPercentage) {
          warnings.push(
            `[${category}] ${tier} tier has ${percentage.toFixed(2)}% (min: ${tierConfig.minPercentage.toFixed(2)}%)`
          );
        }
        if (percentage > tierConfig.maxPercentage) {
          warnings.push(
            `[${category}] ${tier} tier has ${percentage.toFixed(2)}% (max: ${tierConfig.maxPercentage.toFixed(2)}%)`
          );
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate rarity distribution
 */
export function validateRarityDistribution(
  distribution: Record<RarityTier, number>
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const total = Object.values(distribution).reduce((sum, val) => sum + val, 0);

  if (Math.abs(total - 1.0) > 0.01) {
    errors.push(`Rarity distribution must sum to 1.0, got ${total.toFixed(4)}`);
  }

  for (const [tier, percentage] of Object.entries(distribution)) {
    const tierConfig = RARITY_TIERS.find(t => t.tier === tier);
    
    if (tierConfig) {
      if (percentage < tierConfig.minPercentage) {
        warnings.push(
          `${tier} tier is ${percentage.toFixed(2)}% (recommended min: ${tierConfig.minPercentage.toFixed(2)}%)`
        );
      }
      if (percentage > tierConfig.maxPercentage) {
        warnings.push(
          `${tier} tier is ${percentage.toFixed(2)}% (recommended max: ${tierConfig.maxPercentage.toFixed(2)}%)`
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

