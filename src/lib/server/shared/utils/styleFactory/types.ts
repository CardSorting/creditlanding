/**
 * Style Factory Types
 * Type definitions for the trait generation system
 */

export type RarityTier = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type TraitCategory = 
  | 'background' 
  | 'eyes' 
  | 'expression' 
  | 'clothing' 
  | 'accessories' 
  | 'specialEffects';

export interface Trait {
  id: string;
  name: string;
  rarity: RarityTier;
  prompt: string;
  styleSpecificInstructions?: string;
  frequency?: number; // For weighted selection
}

export interface TraitCombination {
  background?: Trait;
  eyes?: Trait;
  expression?: Trait;
  clothing?: Trait;
  accessories?: Trait;
  specialEffects?: Trait;
}

export interface RarityDistribution {
  common: number;
  uncommon: number;
  rare: number;
  epic: number;
  legendary: number;
}

export interface StyleTraitFactory {
  styleId: string;
  readonly styleName: string;  // Read-only, comes from config
  readonly promptModifier: string;  // Read-only, comes from config
  
  getBackgroundTraits(): Trait[];
  getEyesTraits(): Trait[];
  getExpressionTraits(): Trait[];
  getClothingTraits(): Trait[];
  getAccessoriesTraits(): Trait[];
  getSpecialEffectsTraits(): Trait[];
  
  getTraitsByCategory(category: TraitCategory): Trait[];
  generateTraitPrompt(category: TraitCategory, traitId: string): string;
}

export interface TraitGenerationConfig {
  styleId: string;
  stockLimit: number;
  rarityDistribution?: RarityDistribution;
  traitCategories?: TraitCategory[];
  ensureUniqueness?: boolean;
  minTraitVariety?: number;
  baseImageUrl?: string; // User-selected avatar's outputImageUrl (stored when creating drop)
}

export interface GeneratedTrait {
  tokenNumber: number;
  traits: Array<{ trait_type: string; value: string }>;
  rarity: RarityTier;
  rarityScore: number;
  avatarImageUrl: string;
}

