/**
 * Base Style Factory
 * Abstract base class for style-specific trait factories
 */

import { 
  StyleTraitFactory, 
  Trait, 
  TraitCategory,
  RarityTier 
} from './types';

export abstract class BaseStyleFactory implements StyleTraitFactory {
  abstract styleId: string;
  abstract styleName: string;
  abstract promptModifier: string;
  
  abstract getBackgroundTraits(): Trait[];
  abstract getEyesTraits(): Trait[];
  abstract getExpressionTraits(): Trait[];
  abstract getClothingTraits(): Trait[];
  abstract getAccessoriesTraits(): Trait[];
  abstract getSpecialEffectsTraits(): Trait[];
  
  /**
   * Get all traits for a specific category
   */
  getTraitsByCategory(category: TraitCategory): Trait[] {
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
   * Combines the trait prompt with style preservation instructions
   */
  generateTraitPrompt(category: TraitCategory, traitId: string): string {
    const traits = this.getTraitsByCategory(category);
    const trait = traits.find(t => t.id === traitId);
    
    if (!trait) {
      throw new Error(`Trait ${traitId} not found in ${category} for style ${this.styleId}`);
    }
    
    // Build the complete prompt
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
    return [
      ...this.getBackgroundTraits(),
      ...this.getEyesTraits(),
      ...this.getExpressionTraits(),
      ...this.getClothingTraits(),
      ...this.getAccessoriesTraits(),
      ...this.getSpecialEffectsTraits(),
    ];
  }
}

