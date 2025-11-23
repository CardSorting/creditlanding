/**
 * Style Factory Exports
 * Centralized exports for the style factory system
 */

// Core factory
export { StyleFactory } from './StyleFactory';

// Base classes
export { BaseStyleFactory } from './BaseStyleFactory';

// Types
export * from './types';
export type { RarityDistribution } from './types';

// Configuration (single source of truth)
export {
  STYLE_CONFIG,
  TRAIT_CATEGORIES,
  RARITY_TIERS,
  DEFAULT_RARITY_DISTRIBUTION,
  getStyleMetadata,
  getAvailableStyleIds,
  getTraitCategory,
  getTraitCategoriesInOrder,
  type StyleMetadata,
  type TraitCategoryConfig,
  type RarityTierConfig,
} from './config/StyleConfig';

// Registry
export {
  traitRegistry,
  type TraitDefinition,
  type StyleTraitSet,
} from './registry/TraitRegistry';

// Validation
export {
  validateTrait,
  validateTraitSet,
  validateRarityDistribution,
  type ValidationResult,
} from './validation/TraitValidator';

// Builders
export {
  TraitBuilder,
  createTrait,
} from './builders/TraitBuilder';

export {
  StyleFactoryBuilder,
  createStyleFactoryBuilder,
} from './builders/StyleFactoryBuilder';

// Utilities
export {
  calculateDistributionCounts,
  getCombinationKey,
  weightedRandomSelect,
  shuffleArray,
  getFallbackRarity,
  validateRarityPercentages,
  normalizeRarityDistribution,
} from './utils/TraitHelpers';

// Trait Helpers (for factory implementations)
export {
  createColoredEyesTrait,
  createGlowEffectTrait,
  createClothingTrait,
  createBackgroundTrait,
  createAccessoryTrait,
  createSpecialEffectTrait,
  createTraitVariations,
} from './helpers/TraitHelpers';

// Trait Templates
export {
  COMMON_TRAIT_TEMPLATES,
  createTraitFromTemplate,
  createTraitsFromTemplates,
  type TraitTemplate,
} from './templates/TraitTemplates';

// Trait Set Builder
export {
  StyleTraitSetBuilder,
  createTraitSetBuilder,
} from './builders/StyleTraitSetBuilder';

// Export style factories (for direct access if needed)
export { CyberpunkStyleFactory } from './styles/CyberpunkStyleFactory';
export { WatercolorStyleFactory } from './styles/WatercolorStyleFactory';
export { PixelArtStyleFactory } from './styles/PixelArtStyleFactory';
export { AnimeStyleFactory } from './styles/AnimeStyleFactory';
export { OilPaintingStyleFactory } from './styles/OilPaintingStyleFactory';
export { ThreeDRenderStyleFactory } from './styles/ThreeDRenderStyleFactory';
export { PencilSketchStyleFactory } from './styles/PencilSketchStyleFactory';
export { PopArtStyleFactory } from './styles/PopArtStyleFactory';
