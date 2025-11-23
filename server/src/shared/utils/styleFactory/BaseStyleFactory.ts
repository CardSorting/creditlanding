/**
 * Base Style Factory
 * Abstract base class for style-specific trait factories
 * Uses centralized configuration for single source of truth
 */

import { 
  StyleTraitFactory, 
  Trait, 
  TraitCategory,
  RarityTier 
} from './types';
import { getStyleMetadata, getTraitCategoriesInOrder } from './config/StyleConfig';
import { traitRegistry } from './registry/TraitRegistry';

export abstract class BaseStyleFactory implements StyleTraitFactory {
  /**
   * Get style metadata from centralized config
   */
  protected get metadata() {
    return getStyleMetadata(this.styleId);
  }

  abstract styleId: string;
  
  /**
   * Get style name from centralized config
   */
  get styleName(): string {
    return this.metadata.displayName;
  }
  
  /**
   * Get prompt modifier from centralized config
   */
  get promptModifier(): string {
    return this.metadata.promptModifier;
  }
  
  /**
   * Abstract methods - must be implemented by subclasses
   * These should use the trait registry or return traits directly
   */
  abstract getBackgroundTraits(): Trait[];
  abstract getEyesTraits(): Trait[];
  abstract getExpressionTraits(): Trait[];
  abstract getClothingTraits(): Trait[];
  abstract getAccessoriesTraits(): Trait[];
  abstract getSpecialEffectsTraits(): Trait[];
  
  /**
   * Get all traits for a specific category
   * Uses trait registry if available, otherwise falls back to abstract methods
   */
  getTraitsByCategory(category: TraitCategory): Trait[] {
    // Try to get from registry first
    if (traitRegistry.hasStyle(this.styleId)) {
      try {
        return traitRegistry.getTraits(this.styleId, category);
      } catch {
        // Fall back to abstract methods if registry doesn't have the category
      }
    }
    
    // Fall back to abstract methods
    switch (category) {
      case 'background':
        return this.getBackgroundTraits();
      case 'eyes':
        return this.getEyesTraits();
      case 'expression':
        return this.getExpressionTraits();
      case 'clothing':
        return this.getClothingTraits();
      case 'accessories':
        return this.getAccessoriesTraits();
      case 'specialEffects':
        return this.getSpecialEffectsTraits();
      default:
        return [];
    }
  }
  
  /**
   * Generate a trait prompt for Nano Banana Pro
   * Combines the trait prompt with style preservation instructions from centralized config
   */
  generateTraitPrompt(category: TraitCategory, traitId: string): string {
    const traits = this.getTraitsByCategory(category);
    const trait = traits.find(t => t.id === traitId);
    
    if (!trait) {
      throw new Error(`Trait ${traitId} not found in ${category} for style ${this.styleId}`);
    }
    
    // Build the complete prompt using centralized style metadata
    let prompt = `${trait.prompt}\n\n`;
    prompt += `Maintain the existing ${this.styleName} art style of the image.\n`;
    prompt += `Preserve the original artistic rendering technique, color palette, and visual aesthetic.\n\n`;
    
    if (trait.styleSpecificInstructions) {
      prompt += `${trait.styleSpecificInstructions}\n\n`;
    }
    
    prompt += `Only modify/add the specified trait, keep everything else unchanged.`;
    
    return prompt;
  }
  
  /**
   * Get traits filtered by rarity tier
   */
  getTraitsByRarity(category: TraitCategory, rarity: RarityTier): Trait[] {
    return this.getTraitsByCategory(category).filter(t => t.rarity === rarity);
  }
  
  /**
   * Get all traits across all categories
   */
  getAllTraits(): Trait[] {
    const categories = getTraitCategoriesInOrder();
    const allTraits: Trait[] = [];
    
    for (const category of categories) {
      allTraits.push(...this.getTraitsByCategory(category.id as TraitCategory));
    }
    
    return allTraits;
  }
  
  /**
   * Get trait categories in application order
   */
  getTraitCategoriesInOrder(): TraitCategory[] {
    return getTraitCategoriesInOrder().map(c => c.id as TraitCategory);
  }
}
