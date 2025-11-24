/**
 * Trait Registry
 * Centralized registry for all traits across all styles
 * Provides single source of truth for trait definitions
 */

import { Trait, TraitCategory, RarityTier } from '../types';
import { getStyleMetadata } from '../config/StyleConfig';

export interface TraitDefinition {
  id: string;
  name: string;
  rarity: RarityTier;
  prompt: string;
  styleSpecificInstructions?: string;
  frequency?: number;
  metadata?: Record<string, unknown>;
}

export interface StyleTraitSet {
  styleId: string;
  traits: {
    [category in TraitCategory]: TraitDefinition[];
  };
}

/**
 * Trait Registry
 * Centralized storage for all trait definitions
 */
class TraitRegistry {
  private traits: Map<string, StyleTraitSet> = new Map();

  /**
   * Register traits for a style
   */
  register(styleId: string, traitSet: StyleTraitSet): void {
    this.traits.set(styleId, traitSet);
  }

  /**
   * Get traits for a style and category
   */
  getTraits(styleId: string, category: TraitCategory): Trait[] {
    const styleSet = this.traits.get(styleId);
    if (!styleSet) {
      throw new Error(`Traits not found for style: ${styleId}`);
    }

    const traitDefinitions = styleSet.traits[category] || [];
    return traitDefinitions.map(def => this.definitionToTrait(def));
  }

  /**
   * Get all traits for a style
   */
  getAllTraits(styleId: string): Trait[] {
    const styleSet = this.traits.get(styleId);
    if (!styleSet) {
      throw new Error(`Traits not found for style: ${styleId}`);
    }

    const allTraits: Trait[] = [];
    const categories: TraitCategory[] = [
      'background',
      'eyes',
      'expression',
      'clothing',
      'accessories',
      'specialEffects',
    ];

    for (const category of categories) {
      allTraits.push(...this.getTraits(styleId, category));
    }

    return allTraits;
  }

  /**
   * Get traits by rarity
   */
  getTraitsByRarity(styleId: string, category: TraitCategory, rarity: RarityTier): Trait[] {
    return this.getTraits(styleId, category).filter(t => t.rarity === rarity);
  }

  /**
   * Check if style has traits registered
   */
  hasStyle(styleId: string): boolean {
    return this.traits.has(styleId);
  }

  /**
   * Get all registered style IDs
   */
  getRegisteredStyles(): string[] {
    return Array.from(this.traits.keys());
  }

  /**
   * Convert trait definition to Trait
   */
  private definitionToTrait(def: TraitDefinition): Trait {
    return {
      id: def.id,
      name: def.name,
      rarity: def.rarity,
      prompt: def.prompt,
      styleSpecificInstructions: def.styleSpecificInstructions,
      frequency: def.frequency || 1,
    };
  }
}

// Singleton instance
export const traitRegistry = new TraitRegistry();

