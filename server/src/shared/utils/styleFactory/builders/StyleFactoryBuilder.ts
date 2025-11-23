/**
 * Style Factory Builder
 * Builder pattern for creating and registering style factories
 * Provides centralized registration with validation
 */

import { StyleTraitFactory } from '../types';
import { getStyleMetadata, getAvailableStyleIds } from '../config/StyleConfig';
import { traitRegistry, StyleTraitSet } from '../registry/TraitRegistry';
import { validateTraitSet } from '../validation/TraitValidator';

export class StyleFactoryBuilder {
  private styleId: string | null = null;
  private factory: StyleTraitFactory | null = null;
  private traitSet: Partial<StyleTraitSet> | null = null;

  /**
   * Set style ID and validate it exists in config
   */
  withStyleId(styleId: string): this {
    // Validate style exists in config
    try {
      getStyleMetadata(styleId);
      this.styleId = styleId;
    } catch (error) {
      throw new Error(`Style ${styleId} not found in configuration. Available: ${getAvailableStyleIds().join(', ')}`);
    }
    return this;
  }

  /**
   * Set the factory instance
   */
  withFactory(factory: StyleTraitFactory): this {
    // Validate factory matches style ID
    if (this.styleId && factory.styleId !== this.styleId) {
      throw new Error(`Factory styleId (${factory.styleId}) does not match builder styleId (${this.styleId})`);
    }
    
    if (!this.styleId) {
      this.styleId = factory.styleId;
    }
    
    this.factory = factory;
    return this;
  }

  /**
   * Set trait set for registry
   */
  withTraitSet(traitSet: StyleTraitSet): this {
    // Validate trait set matches style ID
    if (this.styleId && traitSet.styleId !== this.styleId) {
      throw new Error(`Trait set styleId (${traitSet.styleId}) does not match builder styleId (${this.styleId})`);
    }
    
    if (!this.styleId) {
      this.styleId = traitSet.styleId;
    }
    
    this.traitSet = traitSet;
    return this;
  }

  /**
   * Build and register the factory
   */
  build(): StyleTraitFactory {
    if (!this.styleId) {
      throw new Error('Style ID is required');
    }

    if (!this.factory) {
      throw new Error('Factory instance is required');
    }

    // Validate trait set if provided
    if (this.traitSet) {
      const validation = validateTraitSet(this.traitSet.traits);
      if (!validation.isValid) {
        throw new Error(`Invalid trait set for ${this.styleId}: ${validation.errors.join(', ')}`);
      }
      if (validation.warnings.length > 0) {
        console.warn(`Trait set warnings for ${this.styleId}:`, validation.warnings);
      }

      // Register traits in registry
      traitRegistry.register(this.styleId, this.traitSet as StyleTraitSet);
    }

    return this.factory;
  }

  /**
   * Reset builder for reuse
   */
  reset(): this {
    this.styleId = null;
    this.factory = null;
    this.traitSet = null;
    return this;
  }
}

/**
 * Helper function to create a style factory builder
 */
export function createStyleFactoryBuilder(): StyleFactoryBuilder {
  return new StyleFactoryBuilder();
}

