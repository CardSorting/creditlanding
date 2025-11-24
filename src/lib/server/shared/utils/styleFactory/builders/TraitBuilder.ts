/**
 * Trait Builder
 * Builder pattern for creating trait definitions
 * Provides type-safe, fluent API for trait creation
 */

import { Trait, RarityTier } from '../types';
import { validateTrait } from '../validation/TraitValidator';

export class TraitBuilder {
  private trait: Partial<Trait> = {};

  /**
   * Set trait ID
   */
  id(id: string): this {
    this.trait.id = id;
    return this;
  }

  /**
   * Set trait name
   */
  name(name: string): this {
    this.trait.name = name;
    return this;
  }

  /**
   * Set rarity tier
   */
  rarity(rarity: RarityTier): this {
    this.trait.rarity = rarity;
    return this;
  }

  /**
   * Set prompt
   */
  prompt(prompt: string): this {
    this.trait.prompt = prompt;
    return this;
  }

  /**
   * Set style-specific instructions
   */
  styleSpecificInstructions(instructions: string): this {
    this.trait.styleSpecificInstructions = instructions;
    return this;
  }

  /**
   * Set frequency (for weighted selection)
   */
  frequency(frequency: number): this {
    this.trait.frequency = frequency;
    return this;
  }

  /**
   * Build and validate the trait
   */
  build(category: string): Trait {
    // Validate required fields
    if (!this.trait.id) {
      throw new Error(`Trait ID is required for category: ${category}`);
    }
    if (!this.trait.name) {
      throw new Error(`Trait name is required for category: ${category}`);
    }
    if (!this.trait.rarity) {
      throw new Error(`Trait rarity is required for category: ${category}`);
    }
    if (!this.trait.prompt) {
      throw new Error(`Trait prompt is required for category: ${category}`);
    }

    const trait: Trait = {
      id: this.trait.id,
      name: this.trait.name,
      rarity: this.trait.rarity!,
      prompt: this.trait.prompt,
      styleSpecificInstructions: this.trait.styleSpecificInstructions,
      frequency: this.trait.frequency || 1,
    };

    // Validate the trait
    const validation = validateTrait(trait, category as any);
    if (!validation.isValid) {
      throw new Error(`Invalid trait: ${validation.errors.join(', ')}`);
    }

    if (validation.warnings.length > 0) {
      console.warn(`Trait warnings for ${trait.id}:`, validation.warnings);
    }

    return trait;
  }

  /**
   * Reset builder for reuse
   */
  reset(): this {
    this.trait = {};
    return this;
  }
}

/**
 * Helper function to create a trait builder
 */
export function createTrait(): TraitBuilder {
  return new TraitBuilder();
}

