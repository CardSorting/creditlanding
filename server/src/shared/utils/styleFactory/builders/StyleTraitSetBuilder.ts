/**
 * Style Trait Set Builder
 * Builder pattern for creating complete trait sets for a style
 * Reduces boilerplate by providing fluent API
 */

import { Trait, TraitCategory, RarityTier } from '../types';
import { createTraitFromTemplate, COMMON_TRAIT_TEMPLATES } from '../templates/TraitTemplates';
import { getStyleMetadata } from '../config/StyleConfig';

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
   * Add background traits
   */
  withBackgrounds(traits: Trait[]): this {
    this.traits.background = traits;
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
   * Add accessories traits
   */
  withAccessories(traits: Trait[]): this {
    this.traits.accessories = traits;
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
   * Add common eyes traits from templates
   */
  withCommonEyes(): this {
    const normalEyes = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.eyes.normal,
      this.styleName,
      this.styleModifier
    );
    const closedEyes = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.eyes.closed,
      this.styleName,
      this.styleModifier
    );
    
    if (!this.traits.eyes) {
      this.traits.eyes = [];
    }
    this.traits.eyes.push(normalEyes, closedEyes);
    return this;
  }

  /**
   * Add common expression traits from templates
   */
  withCommonExpressions(): this {
    const neutral = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.expression.neutral,
      this.styleName,
      this.styleModifier
    );
    const smile = createTraitFromTemplate(
      COMMON_TRAIT_TEMPLATES.expression.smile,
      this.styleName,
      this.styleModifier
    );
    
    if (!this.traits.expression) {
      this.traits.expression = [];
    }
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
}

/**
 * Helper function to create a trait set builder
 */
export function createTraitSetBuilder(styleId: string): StyleTraitSetBuilder {
  return new StyleTraitSetBuilder(styleId);
}

