/**
 * Style Factory
 * Centralized factory for creating style-specific trait factories
 * Uses centralized configuration and registry for single source of truth
 */

import { StyleTraitFactory } from './types';
import { getStyleMetadata, getAvailableStyleIds } from './config/StyleConfig';
import logger from '../../utils/logger';
import { CyberpunkStyleFactory } from './styles/CyberpunkStyleFactory';
import { WatercolorStyleFactory } from './styles/WatercolorStyleFactory';
import { PixelArtStyleFactory } from './styles/PixelArtStyleFactory';
import { AnimeStyleFactory } from './styles/AnimeStyleFactory';
import { OilPaintingStyleFactory } from './styles/OilPaintingStyleFactory';
import { ThreeDRenderStyleFactory } from './styles/ThreeDRenderStyleFactory';
import { PencilSketchStyleFactory } from './styles/PencilSketchStyleFactory';
import { PopArtStyleFactory } from './styles/PopArtStyleFactory';

/**
 * Main factory class for creating style-specific trait factories
 * Uses centralized configuration and follows single source of truth principle
 */
export class StyleFactory {
  private static factories: Map<string, StyleTraitFactory> = new Map();
  private static initialized = false;
  
  /**
   * Initialize all style factories
   * Uses centralized configuration to discover and register all styles
   * Call this once at application startup
   */
  static initialize(): void {
    if (this.initialized) {
      return;
    }
    
    logger.info('Initializing style factories', {
      availableStyles: getAvailableStyleIds(),
    });
    
    try {
      // Register all style factories
      // Each factory is validated against centralized config during registration
      const factories = [
        new CyberpunkStyleFactory(),
        new WatercolorStyleFactory(),
        new PixelArtStyleFactory(),
        new AnimeStyleFactory(),
        new OilPaintingStyleFactory(),
        new ThreeDRenderStyleFactory(),
        new PencilSketchStyleFactory(),
        new PopArtStyleFactory(),
      ];
      
      for (const factory of factories) {
        this.register(factory.styleId, factory);
      }
      
      this.initialized = true;
      
      logger.info('Style factories initialized successfully', {
        count: this.factories.size,
        styles: Array.from(this.factories.keys()),
      });
    } catch (error) {
      logger.error('Failed to initialize style factories', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
  
  /**
   * Register a style factory
   * Validates that style exists in centralized config
   */
  static register(styleId: string, factory: StyleTraitFactory): void {
    // Validate style exists in config
    try {
      getStyleMetadata(styleId);
    } catch (error) {
      throw new Error(`Cannot register factory for unknown style: ${styleId}. Available: ${getAvailableStyleIds().join(', ')}`);
    }
    
    // Validate factory matches style ID
    if (factory.styleId !== styleId) {
      throw new Error(`Factory styleId (${factory.styleId}) does not match registration styleId (${styleId})`);
    }
    
    this.factories.set(styleId, factory);
  }
  
  /**
   * Create a style factory instance
   * Uses centralized configuration for validation
   */
  static create(styleId: string): StyleTraitFactory {
    if (!this.initialized) {
      this.initialize();
    }
    
    // Validate style exists in config
    try {
      getStyleMetadata(styleId);
    } catch (error) {
      throw new Error(`Style not found: ${styleId}. Available styles: ${getAvailableStyleIds().join(', ')}`);
    }
    
    const factory = this.factories.get(styleId);
    if (!factory) {
      throw new Error(
        `Style factory not found: ${styleId}. ` +
        `Available styles: ${Array.from(this.factories.keys()).join(', ')}. ` +
        `Make sure the factory is registered during initialization.`
      );
    }
    
    return factory;
  }
  
  /**
   * Get all registered style IDs
   * Returns styles from centralized config, not just registered factories
   */
  static getAvailableStyles(): string[] {
    if (!this.initialized) {
      this.initialize();
    }
    // Return from centralized config (single source of truth)
    return getAvailableStyleIds();
  }
  
  /**
   * Check if a style is available
   * Checks both config and registered factories
   */
  static hasStyle(styleId: string): boolean {
    if (!this.initialized) {
      this.initialize();
    }
    
    // Check config first (single source of truth)
    try {
      getStyleMetadata(styleId);
      // Then check if factory is registered
      return this.factories.has(styleId);
    } catch {
      return false;
    }
  }
  
  /**
   * Get style metadata
   * Delegates to centralized config
   */
  static getStyleMetadata(styleId: string) {
    return getStyleMetadata(styleId);
  }
}

