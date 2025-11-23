/**
 * Style Trait Set Builder
 * Builder pattern for creating complete trait sets for a style
 * Reduces boilerplate by providing fluent API
 */

import { Trait, TraitCategory, RarityTier } from '../types';
import { createTraitFromTemplate, COMMON_TRAIT_TEMPLATES } from '../templates/TraitTemplates';
import { getStyleMetadata } from '../config/StyleConfig';
import {
  createColoredEyesTrait,
  createGlowEffectTrait,
  createClothingTrait,
  createBackgroundTrait,
  createAccessoryTrait,
  createSpecialEffectTrait,
} from '../helpers/TraitHelpers';

export class StyleTraitSetBuilder {
  private styleId: string;
  private styleName: string;
  private styleModifier: string;
  private traits: Partial<Record<TraitCategory, Trait[]>> = {};

  constructor(styleId: string) {
    this.styleId = styleId;
    const metadata = getStyleMetadata(styleId);
    this.styleName = metadata.displayName;
    this.styleModifier = metadata.promptModifier;
  }

  /**
   * Get style metadata for use in trait creation
   */
  get styleInfo() {
    return {
      styleName: this.styleName,
      styleModifier: this.styleModifier,
    };
  }

  /**
   * Add background traits
   */
  withBackgrounds(traits: Trait[]): this {
    this.traits.background = traits;
    return this;
  }

  /**
   * Add a single background trait using helper
   */
  withBackground(
    name: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.background) {
      this.traits.background = [];
    }
    this.traits.background.push(
      createBackgroundTrait(name, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add eyes traits
   */
  withEyes(traits: Trait[]): this {
    this.traits.eyes = traits;
    return this;
  }

  /**
   * Add a single colored eye trait using helper
   */
  withColoredEyes(
    colorName: string,
    colorHex: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.eyes) {
      this.traits.eyes = [];
    }
    this.traits.eyes.push(
      createColoredEyesTrait(colorName, colorHex, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add expression traits
   */
  withExpressions(traits: Trait[]): this {
    this.traits.expression = traits;
    return this;
  }

  /**
   * Add clothing traits
   */
  withClothing(traits: Trait[]): this {
    this.traits.clothing = traits;
    return this;
  }

  /**
   * Add a single clothing trait using helper
   */
  withClothingItem(
    name: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.clothing) {
      this.traits.clothing = [];
    }
    this.traits.clothing.push(
      createClothingTrait(name, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add accessories traits
   */
  withAccessories(traits: Trait[]): this {
    this.traits.accessories = traits;
    return this;
  }

  /**
   * Add a single accessory trait using helper
   */
  withAccessory(
    name: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.accessories) {
      this.traits.accessories = [];
    }
    this.traits.accessories.push(
      createAccessoryTrait(name, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add special effects traits
   */
  withSpecialEffects(traits: Trait[]): this {
    this.traits.specialEffects = traits;
    return this;
  }

  /**
   * Add a single glow effect trait using helper
   */
  withGlowEffect(
    name: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.specialEffects) {
      this.traits.specialEffects = [];
    }
    this.traits.specialEffects.push(
      createGlowEffectTrait(name, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add a single special effect trait using helper
   */
  withSpecialEffect(
    name: string,
    rarity: RarityTier,
    description: string
  ): this {
    if (!this.traits.specialEffects) {
      this.traits.specialEffects = [];
    }
    this.traits.specialEffects.push(
      createSpecialEffectTrait(name, rarity, this.styleName, this.styleModifier, description)
    );
    return this;
  }

  /**
   * Add common eyes traits from templates
   */
  withCommonEyes(customInstructions?: {
    normal?: string;
    closed?: string;
  }): this {
    if (!this.traits.eyes) {
      this.traits.eyes = [];
    }

    const normalEyes = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.eyes.normal,
      this.styleName,
      this.styleModifier,
      customInstructions?.normal ? { styleSpecificInstructions: customInstructions.normal } : undefined
    );
    
    const closedEyes = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.eyes.closed,
      this.styleName,
      this.styleModifier,
      customInstructions?.closed ? { styleSpecificInstructions: customInstructions.closed } : undefined
    );
    
    this.traits.eyes.push(normalEyes, closedEyes);
    return this;
  }

  /**
   * Add common expression traits from templates
   */
  withCommonExpressions(customInstructions?: {
    neutral?: string;
    smile?: { name?: string; instructions?: string };
  }): this {
    if (!this.traits.expression) {
      this.traits.expression = [];
    }

    const neutral = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.expression.neutral,
      this.styleName,
      this.styleModifier,
      customInstructions?.neutral ? { styleSpecificInstructions: customInstructions.neutral } : undefined
    );
    
    const smile = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.expression.smile,
      this.styleName,
      this.styleModifier,
      customInstructions?.smile ? {
        name: customInstructions.smile.name,
        styleSpecificInstructions: customInstructions.smile.instructions,
      } : undefined
    );
    
    this.traits.expression.push(neutral, smile);
    return this;
  }

  /**
   * Build the complete trait set
   */
  build(): Record<TraitCategory, Trait[]> {
    return {
      background: this.traits.background || [],
      eyes: this.traits.eyes || [],
      expression: this.traits.expression || [],
      clothing: this.traits.clothing || [],
      accessories: this.traits.accessories || [],
      specialEffects: this.traits.specialEffects || [],
    };
  }

  /**
   * Get traits for a specific category (for use in factory methods)
   */
  getTraits(category: TraitCategory): Trait[] {
    return this.traits[category] || [];
  }
}

/**
 * Helper function to create a trait set builder
 */
export function createTraitSetBuilder(styleId: string): StyleTraitSetBuilder {
  return new StyleTraitSetBuilder(styleId);
}

